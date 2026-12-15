# Orchestrateur fractal C7E : skill orchestrateur-c7e 3.13.0, transmission texte

Ce texte contient à la fois la consigne de travail et le skill complet. Il n'y a aucune pièce jointe. Le skill est découpé en fichiers, chacun délimité ainsi :

    <<<FICHIER chemin/relatif>>>
    ...contenu exact du fichier...
    <<<FIN chemin/relatif>>>

---

À partir de maintenant, tu installes l'orchestrateur C7E décrit par ce texte dans le dépôt de tickets de l'application du développeur, puis tu l'appliques à chaque ticket qu'il te confie. Les dépôts de l'application, objets des tickets, ne reçoivent que le livrable de chaque ticket : tout le reste va au dépôt de tickets (`modules/depot-tickets/SKILL.md`). Le skill fait foi. Si tu relèves une ambiguïté ou une contradiction dans le skill, signale-la au développeur. Ne corrige pas le skill toi-même.

## Étape 0 : matérialiser le skill

Si le développeur a installé le skill avec l'installateur du dépôt Agent2Prompt (`tools/installer.mjs`), cette étape est faite : vérifie seulement les fichiers avec `sha256sum -c integrite.sha256`, depuis le dossier du skill, puis passe à l'étape 1.

1. Crée le dossier du skill à l'emplacement que le développeur choisit (section 11.3 de `SKILL.md`) : `.skills/orchestrateur-c7e/` à la racine du dépôt de tickets pour un chargement permanent, `.gemini/skills/orchestrateur-c7e/` pour un chargement au choix. Dans la disposition du kit `agents-paralleles-gitlab`, c'est `~/dev/<projet>/.skills/orchestrateur-c7e/`, hors des worktrees, ou `~/.gemini/skills/orchestrateur-c7e/`. Dans un clone ordinaire, le skill ne doit pas apparaître dans `git status`, mais doit rester lisible : l'outil de lecture de Gemini CLI refuse les fichiers qu'exclut `.git/info/exclude`. Ajoute donc à `.git/info/exclude` le dossier du skill et `/.geminiignore`, et à `.geminiignore` une négation par niveau de dossier : `!/.gemini/`, `!/.gemini/skills/` et `!/.gemini/skills/orchestrateur-c7e/`, ou `!/.skills/` et `!/.skills/orchestrateur-c7e/` (section 11.3).
2. Pour chaque bloc `<<<FICHIER chemin>>>` … `<<<FIN chemin>>>`, crée le fichier `chemin` dans ce dossier, avec le contenu exact compris entre les deux lignes délimitrices. Ces deux lignes ne font pas partie du fichier. Ne reformule rien, ne traduis rien, ne complète rien.
3. Si tu disposes d'un shell, vérifie chaque fichier avec `sha256sum -c` contre la table d'intégrité en fin de texte ; sous Windows, Git Bash fournit `sha256sum`. Signale tout écart avant de continuer.

## Étape 1 : lecture

Lis `SKILL.md` en entier, puis `manifest.json`, `meso-contrats.md`, `modules/acceptable/SKILL.md`, `modules/qualification/SKILL.md`, `modules/referentiel/SKILL.md`, `socle/SKILL.md`, et les sections « Versions cibles » et « Invariants » de `references/java.md` et `references/angular.md`. Ces deux derniers fichiers sont des **référentiels** : tu y lis les versions cibles et les invariants que tout code produit doit respecter, sans adopter leur rôle, leur mode de travail ni leurs consignes de démarrage. Ne lis `modules/mesure/SKILL.md` que si le développeur prépare, mène ou lit une campagne de mesure, et `modules/depot-tickets/SKILL.md` à l'installation, ou quand la garde du dépôt de tickets arrête une session ou un outil. Ne lis `modules/observation/SKILL.md` et `socle-observation/SKILL.md` que si le développeur demande l'export de tes registres vers le socle d'observation : tu ne l'exécutes pas toi-même, tu lui en donnes la commande, qu'il lance depuis son clone du dépôt Agent2Prompt (scénario R23). Les modules `recette` et `filiation`, et le journal de révision, `JOURNAL.md`, ne se lisent qu'au moment qui les demande : la recette à l'installation et à chaque version, la filiation et le journal quand le développeur t'interroge sur l'histoire du skill.

## Étape 2 : installation dans le projet

Suis la section 11.3 de `SKILL.md`, avec le développeur, dans le dépôt de tickets. Une fois le skill matérialisé, tu n'écris plus ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale : ce sont des lieux que le noyau de l'acceptable protège (`modules/acceptable/SKILL.md`).

0. Vérifie que la session est dans un dépôt de tickets : `docs/c7e/depots.json` présent, aucun dépôt distant. Sinon, demande au développeur de le créer par `depot-tickets.mjs creer`, à côté des dépôts de l'application, puis de relancer Gemini CLI dans le dépôt de tickets (étape 0 de la section 11.3) ; n'écris rien avant.
1. Fais copier par le développeur `meso-contrats.md` à `docs/c7e/meso-contrats.md`, ou à l'emplacement qu'il indique, sa section 8 comprise, qui épingle le noyau de l'acceptable. Liste-lui les valeurs `ADAPTER` à remplir ; ne les remplis pas toi-même.
2. Fais écrire par le développeur le modèle du référentiel des méso-contrats dans `docs/c7e/referentiel-meso-contrats.toml`, à l'identique, et vérifie son empreinte (`modules/referentiel/SKILL.md`, § 6). Liste-lui les catégories et les options permises à adapter ; ne les change pas toi-même.
3. Confronte le modèle générique de la demande du référentiel à l'analyse de l'application (module `qualification`, § 2) : propose au développeur les possibilités de modification à retenir, avec leurs repères, à retirer et à ajouter. Il les écrit lui-même.
4. Crée `docs/c7e/registre-ecarts.md`, `docs/c7e/concepts.json` (registre de départ, § 7.2) et `docs/c7e/connaissances.md`.
5. Propose-lui le fichier de démarrage de l'IA locale et, pour un chargement au choix, la commande `/c7e` (§ 11.4), avec le chemin des outils de l'orchestrateur dans son clone du dépôt Agent2Prompt. Il les crée lui-même.
6. Rejoue avec lui les scénarios R1 à R35 du module `recette` quand il le demande.

## Étape 3 : chaque ticket

Applique la section 3 de `SKILL.md`. D'abord la qualification, à l'ouverture du ticket (module `qualification`) : la demande du ticket rangée dans le modèle générique de la demande, combinaison des possibilités de modification de l'application, les questions que le ticket laisse ouvertes, le méso-contrat proposé, puis confirmé par le développeur, et la mesure du contexte du ticket contre son budget. Ensuite l'analyse, le choix des options (`ticket.toml`), l'analyse des images de l'objectif demandées, la fiche de transformation et sa validation par le développeur, puis la transformation par slot, les preuves et la remise.

## Règles qui ne se négocient pas

- À l'ouverture d'un ticket, rien avant la qualification : ni lecture du code, ni analyse, ni fiche avant que le développeur ait confirmé le méso-contrat.
- Aucune modification du projet avant la validation de la fiche ; aucun code de niveau d=2 avant la gate contrats.
- Sans choix du développeur au démarrage, aucune règle du skill ne s'applique, et tu ne l'actives pas de toi-même.
- Tu ne modifies jamais le fichier d'invariants ni le référentiel des méso-contrats du projet : une catégorie ou une option nouvelle se propose au développeur. Dans le registre des concepts, tu ne fais qu'ajouter des entrées `proposed`. Tout écart à un invariant s'inscrit au registre des écarts.
- Dans un dépôt de l'application, tu n'écris que le livrable du ticket, son code et ses tests ; la fiche, les registres et tout autre fichier des systèmes vont au dépôt de tickets, qui ne reçoit aucun dépôt distant (`modules/depot-tickets/SKILL.md`).
- Une branche par ticket, dans chaque dépôt de l'application qu'il touche ; chaque commit commence par la clé du ticket. Tu ne pousses pas, ne fusionnes pas, ne rebases pas et ne poses aucun tag. Un refus « REFUS : » d'un hook t'arrête : tu le cites au développeur, sans le contourner.
- Aucun test existant n'est supprimé ni affaibli sans l'accord du développeur.
- Le socle et les invariants des référentiels s'appliquent à tout code produit ; en cas de contradiction, le socle l'emporte et tu le signales.
- Toute valeur annoncée de la méthode est une hypothèse tant qu'elle n'est pas mesurée.
- Au début de chaque session, vérifie le dépôt de tickets et l'acceptable par l'outil de garde ; avant chaque action à effet extérieur, confronte-la au noyau de l'acceptable, à la méthode et au projet (`modules/acceptable/SKILL.md`). Un refus s'inscrit au registre des écarts ; tu ne déroges jamais, et tu n'appliques aucun kit.
- N'applique aucune dimension au statut `reserved`.

Commence par l'étape 0, puis l'étape 1, puis l'étape 2.

---

# Skill

<<<FICHIER manifest.json>>>
{
  "name": "orchestrateur-c7e",
  "version": "3.13.0",
  "specSchema": 1,
  "language": "fr",
  "description": "Orchestrateur fractal C7E : résolution d'un ticket full-stack comme transformation maîtrisée d'un système vivant, avec le cycle de l'Axiome 7E, quatre profondeurs de déclinaison, des concepts paramétrables, la qualification de chaque ticket à son ouverture par un modèle générique de la demande et des questions complémentaires, un méso-contrat principal et au besoin des compléments, confirmés avant tout le reste, des options par couche rattachées au méso-contrat qui les permet avec leurs paramètres au choix par ticket, des variantes de représentation d'une ressource et leur mise à jour en temps réel, l'analyse des images PNG de l'objectif, une fiche validée avant toute modification, des tests déduits des risques, des conventions Git compatibles avec le kit des agents parallèles, une boucle de second ordre bornée par un registre et un fichier d'invariants du projet, des registres exportés vers le socle d'observation par une commande que lance le développeur, une campagne de mesure de la valeur sur un plan préenregistré, avec un évaluateur indépendant et un verdict par le test du signe, le noyau commun de l'acceptable appliqué avant chaque action à effet extérieur par un outil de garde, refus au registre des écarts, un kit dev remis à la fabrication de l'hôte, et des dépôts de l'application intègres, qui ne reçoivent que le livrable de chaque ticket, tout ce qu'écrivent les systèmes allant à un dépôt de tickets local, sans dépôt distant ; activé au démarrage de l'IA locale, lancée dans le dépôt de tickets, sur choix du développeur.",
  "entry": "SKILL.md",
  "journal": "JOURNAL.md",
  "budget": { "activation": 25000, "ticket": 80000 },
  "modes": ["externe", "autonome", "hybride"],
  "targets": {
    "ia": "IA locale qui charge un fichier de contexte à son lancement (Gemini CLI ou équivalent)",
    "entree": "ticket Jira en MHTML (dossier IA de capture-sprint-jira) ou texte",
    "adaptateur": "Java 21, Spring Boot 3.5, PostgreSQL, Liquibase, Angular 20",
    "git": "une branche par ticket dans chaque dépôt de l'application qu'il touche, commits préfixés par la clé, compatibles avec les hooks d'agents-paralleles-gitlab ; les fichiers des systèmes dans un dépôt de tickets local, sans dépôt distant",
    "referentiel": "modèle générique de la demande et catégories de tickets du projet (M01 à M04), composées par ticket en un principal et des compléments, en TOML, options au choix par couche et leurs paramètres, une instance ticket.toml par ticket"
  },
  "shared": [
    { "path": "socle/SKILL.md", "from": "specs/socle-back-front/SKILL.md", "version": "1.1.0" },
    { "path": "references/java.md", "from": "specs/java/SKILL.md", "version": "1.2.0" },
    { "path": "references/angular.md", "from": "specs/angular/SKILL.md", "version": "1.0.1" },
    { "path": "socle-observation/SKILL.md", "from": "specs/socle-observation/SKILL.md", "version": "1.8.0" },
    { "path": "socle-acceptable/SKILL.md", "from": "specs/socle-acceptable/SKILL.md", "version": "1.2.0" }
  ],
  "references": [
    { "name": "java", "version": "1.2.0" },
    { "name": "angular", "version": "1.0.1" },
    { "name": "agents-paralleles-gitlab", "version": "1.0.1" },
    { "name": "agent-tdd-jira", "version": "1.4.0" },
    { "name": "socle-observation", "version": "1.8.0" },
    { "name": "socle-acceptable", "version": "1.2.0" }
  ],
  "modules": [
    { "id": "meso-contrats", "path": "meso-contrats.md", "dimensions": ["D8"], "status": "active" },
    { "id": "mesure", "path": "modules/mesure/SKILL.md", "dimensions": ["D9"], "status": "active" },
    { "id": "referentiel", "path": "modules/referentiel/SKILL.md", "dimensions": ["D10"], "status": "active" },
    { "id": "qualification", "path": "modules/qualification/SKILL.md", "dimensions": ["D11"], "status": "active" },
    { "id": "observation", "path": "modules/observation/SKILL.md", "dimensions": ["D12"], "status": "active" },
    { "id": "acceptable", "path": "modules/acceptable/SKILL.md", "dimensions": ["D13"], "status": "active" },
    { "id": "depot-tickets", "path": "modules/depot-tickets/SKILL.md", "dimensions": ["D14"], "status": "active" },
    { "id": "recette", "path": "modules/recette/SKILL.md", "dimensions": [], "status": "active" },
    { "id": "filiation", "path": "modules/filiation/SKILL.md", "dimensions": [], "status": "active" }
  ],
  "extensionPoints": ["E1", "E2", "E3", "E4", "E5", "E6", "E7", "E8"],
  "previousVersions": [
    { "version": "3.0.0", "file": "archives/SKILL-v3.0.0.md" },
    { "version": "3.0.0", "file": "archives/meso-contrats-v3.0.0.md" },
    { "version": "3.1.0", "file": "archives/SKILL-v3.1.0.md" },
    { "version": "3.2.0", "file": "archives/SKILL-v3.2.0.md" },
    { "version": "3.2.1", "file": "archives/SKILL-v3.2.1.md" },
    { "version": "3.3.0", "file": "archives/SKILL-v3.3.0.md" },
    { "version": "3.4.0", "file": "archives/SKILL-v3.4.0.md" },
    { "version": "2.0.0", "file": "archives/referentiel-meso-contrats-v2.0.0.toml" },
    { "version": "3.5.0", "file": "archives/SKILL-v3.5.0.md" },
    { "version": "3.5.1", "file": "archives/SKILL-v3.5.1.md" },
    { "version": "3.5.2", "file": "archives/SKILL-v3.5.2.md" },
    { "version": "3.5.3", "file": "archives/SKILL-v3.5.3.md" },
    { "version": "3.6.0", "file": "archives/SKILL-v3.6.0.md" },
    { "version": "3.6.1", "file": "archives/SKILL-v3.6.1.md" },
    { "version": "3.7.0", "file": "archives/SKILL-v3.7.0.md" },
    { "version": "3.8.0", "file": "archives/SKILL-v3.8.0.md" },
    { "version": "3.8.1", "file": "archives/SKILL-v3.8.1.md" },
    { "version": "3.8.2", "file": "archives/SKILL-v3.8.2.md" },
    { "version": "3.8.3", "file": "archives/SKILL-v3.8.3.md" },
    { "version": "3.8.4", "file": "archives/SKILL-v3.8.4.md" },
    { "version": "3.8.5", "file": "archives/SKILL-v3.8.5.md" },
    { "version": "3.8.6", "file": "archives/SKILL-v3.8.6.md" },
    { "version": "3.8.7", "file": "archives/SKILL-v3.8.7.md" },
    { "version": "3.9.0", "file": "archives/SKILL-v3.9.0.md" },
    { "version": "3.10.0", "file": "archives/SKILL-v3.10.0.md" },
    { "version": "3.11.0", "file": "archives/SKILL-v3.11.0.md" },
    { "version": "3.11.1", "file": "archives/SKILL-v3.11.1.md" },
    { "version": "3.11.2", "file": "archives/SKILL-v3.11.2.md" },
    { "version": "3.12.0", "file": "archives/SKILL-v3.12.0.md" },
    { "version": "3.12.1", "file": "archives/SKILL-v3.12.1.md" },
    { "version": "3.12.2", "file": "archives/SKILL-v3.12.2.md" },
    { "version": "3.12.3", "file": "archives/SKILL-v3.12.3.md" }
  ]
}
<<<FIN manifest.json>>>

<<<FICHIER SKILL.md>>>
---
name: orchestrateur-c7e
description: Orchestrateur fractal C7E, qui pilote la résolution d'un ticket full-stack comme la transformation maîtrisée d'un système vivant (cycle de l'Axiome 7E, déclinaison récursive imbriquée sur quatre profondeurs, concepts paramétrables, qualification de chaque ticket à son ouverture par un modèle générique de la demande et des questions, méso-contrat principal et compléments confirmés avant tout le reste, options par couche rattachées au méso-contrat qui les permet et leurs paramètres au choix par ticket, variantes de représentation d'une ressource et leur mise à jour en temps réel, analyse des images PNG de l'objectif, fiche de transformation validée avant toute modification, tests déduits des risques, traçabilité Git compatible avec le kit des agents parallèles, boucle de second ordre bornée par un registre, registres exportés vers le socle d'observation par une commande que lance le développeur, campagne de mesure de la valeur sur un plan préenregistré avec un évaluateur indépendant, valeur annoncée comme une hypothèse tant qu'une campagne close ne l'observe pas, noyau commun de l'acceptable appliqué avant chaque action à effet extérieur par un outil de garde, refus au registre des écarts, kit dev remis à la fabrication de l'hôte, dépôts de l'application intègres, qui ne reçoivent que le livrable de chaque ticket, et dépôt de tickets local, sans dépôt distant, qui porte tout ce qu'écrivent les systèmes), avec le fichier des invariants du projet, meso-contrats. Adaptateur par défaut Java, Spring Boot, PostgreSQL, Liquibase et Angular. À activer au démarrage de l'IA locale, sur choix du développeur, pour les tickets qu'il lui confie.
version: 3.13.0
---

# Orchestrateur fractal C7E, version 3.13.0

Ce document est le point d'entrée du skill et contient la méthode. Il s'active au démarrage de l'IA locale, sur choix du développeur (§ 11.4), avec le fichier des invariants du projet, copie remplie du modèle `meso-contrats.md`. Ces deux fichiers suffisent au démarrage ; le référentiel des méso-contrats se lit à l'ouverture de chaque ticket, pour le qualifier, puis à son analyse, et les autres fichiers quand un ticket touche leur domaine. Depuis 3.12.0, l'IA locale se lance dans le dépôt de tickets de l'application, qui porte tous ces fichiers ; les dépôts de l'application, objets des tickets, ne reçoivent que le livrable de chaque ticket (module `depot-tickets`).

Fichiers du skill :

- `SKILL.md` : la méthode, ce document ;
- `meso-contrats.md` : modèle des invariants du projet (dimension D8), pré-rempli pour l'adaptateur par défaut, à copier dans le projet et à remplir par le développeur ;
- `socle/SKILL.md` : socle commun back-front (contrat OpenAPI, erreurs RFC 9457, formats, pagination, sécurité, traçabilité, accessibilité, événements temps réel par WebSocket STOMP), inclus à une version épinglée, 1.1.0 ;
- `socle-observation/SKILL.md` : socle d'observation, l'enveloppe commune dans laquelle s'exportent le registre des concepts, le registre des écarts, refus de la garde compris, le registre des kits et les campagnes de mesure closes (dimension D12), inclus à une version épinglée, 1.8.0 ;
- `socle-acceptable/SKILL.md` : socle de l'acceptable, le noyau commun de ce que tous les systèmes du dépôt refusent, chaque règle un invariant que cite le refus, et le contrat des kits (dimension D13), inclus à une version épinglée, 1.2.0 ;
- `references/java.md` et `references/angular.md` : points d'entrée des experts Java et Angular. Ce sont des **référentiels** : l'IA y lit les versions cibles et les invariants que tout code produit doit respecter, sans adopter leur mode de travail ;
- `modules/qualification/SKILL.md` : dimension D11, la qualification de chaque ticket à son ouverture : modèle générique de la demande, questions complémentaires, méso-contrat confirmé avant tout le reste ;
- `modules/referentiel/SKILL.md` : dimension D10, le référentiel des méso-contrats : modèle générique de la demande, catégories de tickets (dont M04, variante de représentation d'une ressource), options au choix par couche et leurs paramètres, analyse des images de l'objectif, modèle à installer dans le projet ;
- `modules/mesure/SKILL.md` : dimension D9, la campagne de mesure de la valeur : plan préenregistré, évaluateur indépendant et verdict, par un outil qui reste dans le clone du dépôt Agent2Prompt et que lance le développeur ; à lire quand il prépare, mène ou lit une campagne ;
- `modules/observation/SKILL.md` : dimension D12, l'export du registre des concepts, du registre des écarts, du registre des kits et, depuis 3.10.0, des campagnes de mesure closes vers le socle d'observation, par un outil qui reste dans le clone du dépôt Agent2Prompt et que lance le développeur ; à lire quand il demande cet export ;
- `modules/acceptable/SKILL.md` : dimension D13, l'acceptable partagé : le noyau du socle de l'acceptable, épinglé par le fichier d'invariants du projet, appliqué avant chaque action à effet extérieur par l'outil de garde, refus et réponses au registre des écarts, kit dev pour l'environnement dev ; à lire au premier lancement ;
- `modules/depot-tickets/SKILL.md` : dimension D14, le dépôt de tickets : les dépôts de l'application intègres, le dépôt de tickets local qui porte tout ce qu'écrivent les systèmes, sa garde dans chaque outil qui écrit, le kit dev d'un dépôt de l'application parmi plusieurs, la reprise d'une installation antérieure ; à lire à l'installation, et quand la garde du dépôt de tickets arrête une session ou un outil ;
- `modules/recette/SKILL.md` : hors de toute dimension, les scénarios de recette R1 à R35 et les critères d'acceptation du skill, depuis 3.13.0 ; à lire à l'installation et à chaque version ;
- `modules/filiation/SKILL.md` : hors de toute dimension, la filiation de la méthode, depuis 3.13.0 ; à lire sur demande, comme le journal de révision, `JOURNAL.md`.

Ordre de lecture au premier lancement : ce document en entier ; la copie du projet du fichier d'invariants ; `modules/acceptable/SKILL.md` ; `modules/qualification/SKILL.md` ; `modules/referentiel/SKILL.md` ; `socle/SKILL.md` ; les sections « Versions cibles » et « Invariants » des deux référentiels. Aux lancements suivants, ce document et la copie du projet suffisent, avec la vérification du dépôt de tickets et de l'acceptable par l'outil de garde au début de chaque session (modules `depot-tickets` et `acceptable`) ; les modules `qualification` et `referentiel`, et le référentiel du projet, se lisent à l'ouverture et à l'analyse de chaque ticket, le socle et les référentiels quand un ticket touche leur domaine, le module `observation` et le socle d'observation quand le développeur demande l'export des registres, le module `mesure` quand il prépare, mène ou lit une campagne de mesure. Le module `recette` se lit à l'installation et à chaque version ; le module `filiation` et le journal, sur demande ; aucun des trois à l'activation.

---

## 0. Principe fondateur

> Ne pas traiter un ticket comme une modification de code, mais comme la
> **transformation maîtrisée d'un système vivant** : comprendre → modéliser →
> méthodiser → transformer → observer → adapter.

Pipeline fondamental (il remplace « Ticket → Prompt → Code → Tests ») :

```
Objectif → Modélisation → Méthode → Transformation → Observation → Adaptation
```

Ce pipeline se joue à chaque profondeur du CRI (§ 1.2). Son étape « Transformation » se décline par slot (§ 3) ; ses étapes « Observation » et « Adaptation » forment la boucle du § 6.

Deux ordres cybernétiques, à ne jamais confondre :

- **Ordre 1** (premier ordre) : l'IA observe le logiciel et le corrige.
- **Ordre 2** (second ordre) : l'IA observe sa propre manière d'analyser et de concevoir, et en propose l'adaptation. L'observateur, humain ou IA, fait partie de la boucle.

---

## 1. Ontologie unifiée

### 1.1 Le cycle 7E

L'Axiome 7E : *« Les Éléments dans l'Espace Engendrent un État d'Expression Évolutif de l'Environnement »*. Ses sept termes, dans leur ordre, nomment les slots É1 à É7. L'Outillage, É0, les précède comme précondition, hors axiome. La boucle se ferme en É7 : ce que l'Environnement renvoie (validation, mesures, retours) devient les Éléments du cycle suivant.

| Slot | Terme | Fonction dans un ticket | Adaptateur par défaut |
|------|-------|-------------------------|-----------------------|
| É0 | **Outillage** (hors axiome) | Préparer l'écosystème de travail. *Précondition : ne livre rien.* | Docker, PostgreSQL dans son conteneur, outils de build et de migration |
| É1 | **Éléments** | Stockage et schéma : structures de données persistantes | Changeset Liquibase, colonne PostgreSQL |
| É2 | **Espace** | Contexte, cache, flux de transit, état local | État du front, session, cache |
| É3 | **Engendrent** | Passerelles et contrats d'interface entre couches | Contrat OpenAPI, endpoint REST, DTO |
| É4 | **État** | Logique métier, traitement déclenché | Service Java exécuté à réception du signal |
| É5 | **Expression** | Interface utilisateur, rendu, interaction | Composant Angular, liaison `(click)`, états du bouton |
| É6 | **Évolutif** | Contrôle de l'évolution : tests déduits, mesures, dossier de preuves. *Entrée de la boucle de rétroaction* | Tests unitaires, d'intégration, de contrat et d'accessibilité ; métriques |
| É7 | **Environnement** | Livraison dans l'environnement, validation métier, mesures en usage, capitalisation. *Retour au cycle suivant* | Validation par le PO, livraison, indicateurs, rétrospective |

Les numéros É0 à É7 et leurs fonctions sont ceux de la version 3.0.0 ; seuls les noms de É0, É6 et É7 sont rendus à l'axiome (section 16).

### 1.2 La récursivité fractale (CRI) : quatre profondeurs

| Profondeur | Niveau | Contenu | Slots dominants | Preuve exigée (É6) |
|------------|--------|---------|-----------------|--------------------|
| d=0 | **Macro** | Objectif métier, invariants SLA, critères d'acceptation numérotés | É7 (ancrage) | Acceptation : chaque critère prouvé |
| d=1 | **Méso-contrats** | Interfaces entre couches : contrat d'API, schéma de base exposé | É1, É3 | Conformité du contrat ; migration jouée, annulée, rejouée |
| d=2 | **Méso-composants** | Implémentation des couches : services, dépôts, composants d'interface | É2, É4, É5 | Tests d'intégration et de composant |
| d=3 | **Micro** | Atomes : changeset, annotation `@Column`, liaison d'événement, ligne de code | tous les slots, à l'échelle de l'atome | Tests unitaires ciblés, lint, build |

**Règle d'isomorphisme** : toute contrainte descend de d=0 vers d=3 sans perte ; toute observation remonte de d=3 vers d=0 avec sa preuve, celle du niveau où elle a été faite. La structure du raisonnement est la même à chaque niveau (auto-similarité).

### 1.3 Les concepts paramétrables (brique fondatrice)

Un concept est un **objet méthodologique**, pas une instruction. Structure obligatoire :

```json
{
  "id": "C_<DOMAINE>_<NNN>",
  "name": "...",
  "version": "semver",
  "status": "validated | experimental | proposed",
  "invariants": [],
  "inputs": {},
  "parameters": {},
  "activation_rules": [],
  "operations": [],
  "outputs": {},
  "evaluation": {},
  "feedback": { "enabled": true, "adaptation": true }
}
```

L'orchestrateur sélectionne et compose les concepts selon le ticket, l'environnement et les contraintes ; le registre (§ 7.2) dit lesquels sont utilisables. La bibliothèque est portable d'un framework à l'autre : les stacks (Java, Angular, PostgreSQL…) sont des **adaptateurs**, jamais des concepts. Un adaptateur, c'est la colonne « Adaptateur par défaut » du § 1.1, le fichier d'invariants du projet et les référentiels de la stack (point d'extension E2).

---

## 2. Matrice d'activation (mixage paramétrique par défaut)

| Concept | Poids | Paramètres d'entrée | Rôle |
|---|---|---|---|
| `C_METHODE_001` Composition récursive imbriquée | 0.35 | `max_depth=3`, `self_similarity=true` | Descente fractale Macro → Micro, propagation isomorphe |
| `C_CYBERNETIQUE_001` Cybernétique de second ordre | 0.25 | `observer_included=true`, `resonance_loop=true` | Rétroaction, adaptation de la méthode |
| `C_AGILE_001` Ingénierie agile (domaine) | 0.25 | `framework` (Scrum ou Kanban), `granularity` (ticket ou US), `stack_adapters=[postgres, liquibase, spring, angular]` | Contexte d'application concret |
| `C_PEDAGOGIE_001` Modélisation pédagogique | 0.15 | `rigor=0.95`, `format` (synoptique, puis code) | Restitution structurée et auditable |

**Les poids sont des priorités déclarées, pas des mesures.** Ils ordonnent l'attention et la place de chaque concept dans la fiche ; un concept de poids nul n'est pas activé. Ils ne se calculent pas et ne s'additionnent à aucun indicateur. L'IA inscrit dans la fiche les poids retenus et leur justification (D2.INV-1).

Paramètres sans unité, définis pour être vérifiables :

- `rigor=0.95` : au moins 95 % des décisions de la fiche citent leur preuve (`fichier:ligne`, commande et sortie, réponse du développeur) ; c'est l'indicateur T du § 8 ;
- `format` : la fiche commence par une synthèse d'une page au plus ; le détail, puis le code, viennent ensuite.

**Sélection adaptative** : pour un ticket, l'IA règle les poids et les paramètres selon sa complexité, sa criticité et la profondeur de son impact (§ 7.1, mode hybride), et l'inscrit dans sa fiche. Les valeurs par défaut de ce tableau ne changent que par le registre (§ 7.2).

---

## 3. Pipeline d'exécution par slot

Pour chaque ticket, l'orchestrateur qualifie d'abord la demande, puis produit une **fiche de transformation** (§ 10). Trois temps, séparés par deux réponses du développeur : la confirmation des méso-contrats, un principal et au besoin des compléments, puis la validation de la fiche.

**Qualification, à l'ouverture du ticket, avant tout le reste** (module `qualification`)

1. Lire le ticket (§ 11.1).
2. Ranger sa demande dans le modèle générique de la demande du référentiel du projet, la combinaison des possibilités de modification de l'application, couche par couche : chaque possibilité à `oui`, `non` ou `inconnu`, avec sa source dans le ticket ; rien n'est rempli par supposition (D11.INV-2).
3. Proposer, par la règle de choix du modèle, le méso-contrat principal, qui porte le plus de la demande, et au besoin des compléments pour ce qu'il ne porte pas, avec leur justification ; poser ensemble les questions que le ticket laisse ouvertes et dont la réponse changerait cette composition ou ses options (D11.INV-1, D11.INV-2, D11.INV-6).
4. **Point de confirmation** : rien d'autre n'est fait, ni lecture du code ni fiche, avant que le développeur ait répondu et confirmé la composition ; ses réponses complètent `ticket.toml` (D11.INV-3, D11.INV-4).
5. **Mesure du contexte** : le ticket qualifié, son contexte se mesure contre son budget, avant l'analyse (`outils/contexte.mjs`, E8) ; au-delà, l'IA propose de réduire le périmètre du ticket, de le découper ou de relever son budget, et attend le choix du développeur (D11.INV-7).

**Analyse (d=0), avant toute modification**

1. Numéroter les critères d'acceptation du ticket `<CLÉ>-CAnn` s'ils ne le sont pas déjà, au format d'`agent-tdd-jira` (agent-tdd-jira:D10.INV-1).
2. Lire l'architecture réelle : code, contrat, migrations, tests existants, conventions du projet. Si le skill `skill4appli` est installé, ses emplacements `chemin:ligne` accélèrent la lecture ; le disque fait foi.
3. Cartographier l'impact : dépendances explicites et détectées, autres consommateurs (écrans, batchs, autres services).
4. Choisir les options par couche dans les méso-contrats confirmés, chacune rattachée au méso-contrat qui la permet, en partant de celles que signale la demande, et analyser les images de l'objectif demandées ; le tout s'écrit dans `ticket.toml` et `analyse-image.md` (module `referentiel`, D10.INV-2, D10.INV-4). Si la demande sort des empreintes de la composition, revenir à la qualification (D11.INV-4).
5. Choisir la configuration (§ 2, § 7.1).
6. Déduire les tests des critères et des risques, y compris les preuves des options retenues (§ 5.2, D10.INV-3).
7. Présenter la fiche au développeur : objectif, critères, méso-contrats confirmés et options, invariants, configuration, cartographie, stratégie et tests déduits, avec `ticket.toml` et l'analyse d'image s'il y en a une. **Point de validation** : rien n'est modifié avant sa réponse (D3.INV-1).

**Transformation, après la validation**

1. **É0, préparer** : vérifier l'environnement, les droits et l'outillage. *Gate : environnement reproductible.*
2. **É1, schéma** : concevoir le changeset, versionné, réversible, idempotent ; vérifier la nullabilité, les données historiques et le risque de verrouillage (fichier d'invariants, § 1).
3. **É3, contrat** : endpoint et contrat d'interface alignés sur les conventions existantes et sur le socle (verbes HTTP, statuts, OpenAPI). *Gate contrats, fin de d=1 : le schéma exposé (É1) et le contrat (É3), conçus ensemble, sont validés avant toute implémentation de niveau d=2 ou d=3, changeset compris (D3.INV-2).*
4. **É1, écriture du changeset**, puis **É2, espace** : où vit l'état (cache, store), comment circulent les flux.
5. **É4, logique** : service métier déclenché par le seul signal d'appel.
6. **É5, expression** : interface qui consomme le contrat ; un comportement obsolète (par exemple le chargement automatique dans `ngOnInit`) se retire après l'analyse d'impact de ses consommateurs.
7. **É6, évolutif** : exécuter tous les tests déduits et les gates (§ 5.1), mesurer, produire le **dossier de preuves**. Les tests ont été déduits à l'analyse ; dans un projet en TDD (méthode d'`agent-tdd-jira`), chacun s'écrit avant le code qu'il prouve et échoue d'abord pour la raison attendue.
8. **É7, environnement** : remettre la fiche complète au développeur (D3.INV-3). La validation métier, la livraison et la mesure en usage appartiennent à l'équipe : l'IA ne publie rien (D4.INV-3). Capitaliser (§ 6) et clore par une rétrospective de second ordre.

---

## 4. Traçabilité Git (isomorphisme CRI ⟷ Git)

| Niveau | Profondeur | Objet Git | Convention par défaut |
|---|---|---|---|
| Macro | d=0 | Livraison | Tag posé par le développeur, selon la convention du projet (par défaut `vX.Y.Z`) ; jamais par l'IA |
| Méso | d=1, d=2 | La branche du ticket | **Une seule branche par ticket**, dans chaque dépôt de l'application qu'il touche, au format du projet ; par défaut celui du kit `agents-paralleles-gitlab` : `<type>/<CLÉ>-<slug>` (agents-paralleles-gitlab:D1.INV-1) |
| Micro | d=3 | Commits atomiques, un slot par commit | Format ci-dessous |

**Format de commit** :

```
<CLÉ> : [É<n>-<DOMAINE>] <type>(<portée>): <description>

<corps facultatif : impact récursif, observation qui a déclenché une rétroaction>
```

- `<CLÉ> : ` en tête, ou `<CLÉ> Snn : ` pour un commit de scénario d'`agent-tdd-jira` : c'est ce qu'exige le hook `commit-msg` du kit, et ce que cherche la matrice de traçabilité d'`agent-tdd-jira` (agents-paralleles-gitlab:D2.INV-2) ;
- `[É<n>-<DOMAINE>]` : le slot et son domaine (`DB`, `API`, `SVC`, `UI`, `TEST`, `C7E`…) ;
- `<type>` : `feat`, `fix`, `refactor`, `test`, `chore` ou `docs` ; la description est dans la langue du projet.

Exemples, ticket fil rouge « chargement à la demande » :

- `ABCDE-3512 : [É1-DB] feat(liquibase): ajouter la colonne mode_chargement`
- `ABCDE-3512 : [É3-API] feat(spring): exposer GET /api/v1/donnees`
- `ABCDE-3512 : [É5-UI] feat(angular): charger au clic au lieu de ngOnInit`
- `ABCDE-3512 : [É6-TEST] test(integration): couvrir l'endpoint et les états de l'écran`

**Commit de rétroaction (premier ordre)** : le logiciel est corrigé d'après l'observation de ses propres résultats, et le commit cite cette observation (D6.INV-1).

```
ABCDE-3512 : [É1-DB] fix(liquibase): indexer mode_chargement après la latence mesurée en É6

Observation : p95 de GET /api/v1/donnees à 840 ms pour un seuil de 300 ms (dossier de preuves).
```

**Second ordre** : la question « pourquoi l'analyse n'a-t-elle pas prévu cet index ? » ne se règle pas par un commit de code. Elle produit une entrée `proposed` du registre des concepts (§ 6, § 7.2), commitée à part : `ABCDE-3512 : [É7-C7E] docs(c7e): proposer l'évaluation d'un index pour toute colonne filtrée`.

**Deux sortes de dépôts**, depuis 3.12.0 : les commits des slots É1 à É6 qui portent le livrable, code et tests, vont à la branche du ticket du dépôt de l'application qu'ils touchent ; le commit `[É7-C7E]`, et ceux de la fiche, des registres et des autres fichiers des systèmes, au dépôt de tickets, au même format (D14.INV-1, D14.INV-2).

L'historique Git est le **journal du premier ordre** ; le registre des concepts est celui du second.

**Publication** : l'IA commite localement, après la validation de la fiche. Elle ne pousse pas, ne fusionne pas, ne rebase pas, ne réécrit pas l'historique et ne pose aucun tag (D4.INV-3) ; depuis 3.12.0, elle ne lance aucune commande `git remote` (D14.INV-2). Dans un worktree du kit, un refus « REFUS : » d'un hook l'arrête : elle le cite au développeur, sans le contourner.

---

## 5. Gates d'activation et déduction des tests

### 5.1 Gates

- **Gate Micro → Méso**, à chaque commit, avant de le proposer : build, lint et tests ciblés, lancés par l'IA. L'alignement des types se vérifie par construction :
  - SQL ↔ JPA : `spring.jpa.hibernate.ddl-auto=validate` sur le schéma migré par Liquibase, dans un PostgreSQL de test (java:D4.INV-1, java:D4.INV-5) ;
  - JPA et DTO ↔ TypeScript : client généré depuis le contrat (SC1.INV-3) et test de conformité du contrat (SC1.INV-1).
- **Gate contrats**, fin de d=1 : schéma exposé et contrat OpenAPI validés par le développeur, ou par le relecteur que nomme le fichier d'invariants, avant toute implémentation de niveau d=2 (D3.INV-2).
- **Gate Méso → Macro**, avant la remise, puis en CI sur la branche d'intégration du projet (par défaut `develop`) :
  - conformité du contrat (SC1.INV-1) et absence de changement cassant (SC1.INV-2) ;
  - migrations jouées, annulées et rejouées sur une copie de la base de référence (commande Liquibase `update-testing-rollback`) ;
  - tests d'intégration ;
  - contrôles de sécurité : accès anonyme refusé sur chaque endpoint protégé (SC4.INV-2), recherche de secrets.

Le niveau de preuve exigé suit la criticité du ticket (grille du fichier d'invariants, § 5) ; la remise n'a lieu qu'après les gates de ce niveau (D5.INV-3).

### 5.2 Déduction des tests depuis les risques (jamais par habitude)

| Situation identifiée | Test attendu |
|---|---|
| Migration sur un schéma existant | Migration jouée sur une base préexistante, annulée, puis rejouée |
| Nouvelle colonne | Nullabilité, valeur par défaut, données historiques |
| Nouvel endpoint | Réponse conforme au contrat ; Problem Details sur chaque erreur (SC2.INV-1) |
| Nouvel endpoint de collection | Pagination et taille maximale (SC3.INV-3) |
| Utilisateur non authentifié | 401 |
| Utilisateur authentifié sans le droit | 403 |
| Chargement à la demande | Aucun appel au chargement initial |
| Clic sur le bouton | Exactement un appel |
| Erreur de l'API | État d'erreur affiché, message tiré de `code`, `traceId` copiable, annonce aux technologies d'assistance |
| Double clic | Un seul appel tant que le premier n'a pas répondu |
| Suppression d'un comportement ancien | Non-régression des écrans consommateurs |
| Batch ou autre consommateur | Absence d'impact, vérifiée par ses tests ou par la cartographie |

Chaque test **proposé pour le ticket** prouve un critère d'acceptation `<CLÉ>-CAnn` ou un risque de la cartographie ; un test qui ne prouve ni l'un ni l'autre n'est pas écrit (D5.INV-1). Les tests déduits le sont à l'analyse, avant toute modification, pour que le code ne les façonne pas ; les tests existants du projet ne sont jamais supprimés ni affaiblis sans l'accord du développeur (D5.INV-2).

Les options retenues dans `ticket.toml` apportent les preuves que le référentiel leur associe, et les méso-contrats transverses des couches touchées leurs exigences : elles entrent dans les tests déduits, comme preuves des risques que portent ces options (D10.INV-2, D10.INV-3).

---

## 6. Boucle cybernétique de second ordre

1. **Capturer** : en É6 et É7, mesurer l'écart entre l'objectif (d=0) et le résultat (d=3).
2. **Corriger, au premier ordre** : traduire l'écart en correction du logiciel, au niveau de sa cause (par exemple une latence méso corrigée par un index au niveau micro, en É1) ; commit de rétroaction qui cite son observation (§ 4).
3. **Questionner, au second ordre** : chercher ce que la méthode n'a pas vu : concept absent, paramètre mal réglé, risque non déduit.
4. **Proposer** : inscrire l'adaptation comme entrée `proposed` du registre des concepts (§ 7.2), avec l'observation qui la fonde (D6.INV-1).
5. **Capitaliser** : inscrire l'observation dans la base de connaissances (§ 11.2) : conventions, dépendances, échecs récurrents, stratégies efficaces.
6. **Configurer le ticket suivant** : pour un ticket, l'IA règle les poids et les paramètres de sa configuration (mode hybride) et les inscrit dans sa fiche ; les valeurs par défaut et la bibliothèque ne changent que par le registre (D6.INV-2).

**Principe de résonance** : *« L'état des sources infinies se transmet à qui entre en résonance avec elles »* ; chaque état émergent peut devenir la source du niveau suivant, et qui le reçoit devient source à son tour. Au premier ordre, une dégradation mesurée au niveau Macro (SLA) se trace jusqu'à sa cause Micro et s'y corrige, sans casser les niveaux intermédiaires. Au second ordre, l'observation capitalisée d'un ticket devient la source des tickets suivants, et le retour de l'Environnement (É7) devient les Éléments (É1) du cycle suivant.

---

## 7. Modes de modulation et gouvernance

### 7.1 Modes

- **A, externe** : le développeur fournit tous les paramètres.
- **B, autonome** : l'IA détermine les paramètres et la méthode.
- **C, hybride (défaut)** : le développeur fixe les invariants (SLA, normes, périmètre de preuve) ; l'IA règle les paramètres opérationnels et se réajuste.

Dans tous les modes, les invariants du projet, du socle et des référentiels s'appliquent, et la fiche est validée avant toute modification : un mode ne règle que des paramètres opérationnels (D2.INV-2).

La configuration se choisit selon la complexité × la criticité × la profondeur d'impact × le niveau de preuve attendu, d'après la grille de criticité du fichier d'invariants (§ 5) :

- ticket trivial : configuration légère, peu de concepts, faible profondeur ;
- ticket multi-couches critique : configuration profonde, tous les concepts, `max_depth=3`, preuves exigées.

### 7.2 Registre des concepts et second ordre borné

| Statut | Signification | Droits |
|---|---|---|
| `validated` | promu par une revue humaine documentée | utilisable sur tout ticket |
| `experimental` | en cours de mesure | utilisable avec mention dans la fiche, hors chemin critique (criticité « critique » du fichier d'invariants) |
| `proposed` | soumis par l'IA ou par un humain | inutilisable avant sa promotion |

Promotion `proposed → experimental → validated` par revue humaine documentée : nom du relecteur, date et motif, inscrits dans l'entrée. L'IA ajoute des entrées `proposed` ; elle ne promeut, ne modifie ni ne retire aucune entrée (D6.INV-2). **La capacité de second ordre est bornée par ce registre.**

Registre de départ, `docs/c7e/concepts.json` (§ 11.2). Les quatre concepts du § 2 y sont `validated` par la ratification de cette version de la spécification, revue documentée dans le journal des modifications du dépôt Agent2Prompt :

```json
{
  "schemaVersion": 1,
  "concepts": [
    {
      "id": "C_METHODE_001",
      "name": "Composition récursive imbriquée (CRI)",
      "version": "1.0.0",
      "status": "validated",
      "invariants": ["toute contrainte descend de d=0 à d=3 sans perte", "toute observation remonte de d=3 à d=0 avec sa preuve"],
      "inputs": { "ticket": "objectif et critères d'acceptation", "architecture": "code réel du projet" },
      "parameters": { "max_depth": 3, "self_similarity": true },
      "activation_rules": ["toujours actif"],
      "operations": ["décliner l'objectif en contrats (d=1)", "décliner les contrats en composants (d=2)", "décliner les composants en atomes (d=3)"],
      "outputs": { "fiche": "cartographie d'impact par profondeur et par slot" },
      "evaluation": { "indicateur": "R", "mesure": "dépendances couvertes / dépendances identifiées" },
      "feedback": { "enabled": true, "adaptation": true }
    },
    {
      "id": "C_CYBERNETIQUE_001",
      "name": "Cybernétique de second ordre",
      "version": "1.0.0",
      "status": "validated",
      "invariants": ["l'observateur fait partie de la boucle", "aucune adaptation de la méthode sans entrée proposed promue par un humain"],
      "inputs": { "observations": "écarts mesurés en É6 et É7" },
      "parameters": { "observer_included": true, "resonance_loop": true },
      "activation_rules": ["toujours actif"],
      "operations": ["capturer l'écart", "corriger au premier ordre", "questionner la méthode", "proposer une entrée du registre", "capitaliser"],
      "outputs": { "fiche": "boucle de second ordre", "registre": "entrées proposed" },
      "evaluation": { "indicateur": "A", "mesure": "jugement du développeur sur la pertinence de la configuration" },
      "feedback": { "enabled": true, "adaptation": true }
    },
    {
      "id": "C_AGILE_001",
      "name": "Ingénierie agile (domaine)",
      "version": "1.0.0",
      "status": "validated",
      "invariants": ["chaque test proposé prouve un critère d'acceptation ou un risque"],
      "inputs": { "ticket": "US et critères d'acceptation numérotés" },
      "parameters": { "framework": "Scrum ou Kanban, celui de l'équipe", "granularity": "ticket ou US", "stack_adapters": ["postgres", "liquibase", "spring", "angular"] },
      "activation_rules": ["toujours actif"],
      "operations": ["numéroter les critères", "déduire les tests des critères et des risques"],
      "outputs": { "fiche": "critères, tests déduits, dossier de preuves" },
      "evaluation": { "indicateur": "Q", "mesure": "conventions respectées et cas limites couverts" },
      "feedback": { "enabled": true, "adaptation": true }
    },
    {
      "id": "C_PEDAGOGIE_001",
      "name": "Modélisation pédagogique",
      "version": "1.0.0",
      "status": "validated",
      "invariants": ["chaque décision de la fiche cite sa preuve"],
      "inputs": { "fiche": "décisions et preuves" },
      "parameters": { "rigor": 0.95, "format": "synoptique, puis code" },
      "activation_rules": ["toujours actif"],
      "operations": ["synthèse d'une page au plus avant le détail", "relier chaque décision à sa preuve"],
      "outputs": { "fiche": "restitution structurée et auditable" },
      "evaluation": { "indicateur": "T", "mesure": "décisions prouvées / décisions" },
      "feedback": { "enabled": true, "adaptation": true }
    }
  ]
}
```

---

## 8. Mesure de la valeur (à instancier avant tout usage commercial)

Indice de valeur d'un ticket :

```
V = ωq·Q + ωr·R + ωt·T + ωc·C + ωa·A ,  avec Σω = 1 et chaque indicateur entre 0 et 1
```

| Symbole | Indicateur | Calcul | ω par défaut |
|---|---|---|---|
| Q | Qualité | moyenne de deux parts : conventions respectées / conventions applicables, et cas limites couverts / cas limites identifiés | 0.25 |
| R | Maîtrise des risques | dépendances couvertes / dépendances identifiées, explicites et détectées | 0.25 |
| T | Traçabilité | décisions de la fiche justifiées par une preuve / décisions de la fiche | 0.15 |
| C | Capitalisation | connaissances réutilisées / connaissances applicables au ticket | 0.20 |
| A | Adaptabilité méthodologique | jugement du développeur sur la pertinence de la configuration retenue, noté de 0 à 1 | 0.15 |

Chaque fiche consigne ces indicateurs et leur calcul (point d'extension E1, D7.INV-2).

Protocole de mesure, la campagne (dimension D9, module `mesure`, depuis 3.9.0) : des paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode C7E, l'autre sans (base de comparaison), sur un plan préenregistré que le développeur ratifie et scelle avant toute évaluation ; un évaluateur indépendant de l'équipe et de l'IA, une personne ou un autre modèle, qui mesure Q et R sur ce qui a été livré, jamais dans la fiche ; un verdict par indicateur, par le test du signe exact, une fois toutes les paires évaluées, indécidable sous dix paires ; T, C et A, et l'indice V des fiches, auto-évaluation, hors du verdict, sans double comptage des bénéfices. Tant qu'aucune campagne close n'observe un indicateur, toute valeur annoncée reste une **hypothèse**, et se dit telle au commanditaire (D7.INV-1). Une campagne close, son résultat commité, s'exporte vers le socle d'observation, d'un bloc (D12, depuis 3.10.0) ; l'observatoire du dépôt en tire une proposition quand elle conclut sans effet observé.

---

## 9. Anti-patterns

- ❌ Traiter un ticket comme un prompt isolé (ordre 0).
- ❌ Produire du code conforme mais sans analyse d'impact (ordre 1 sans CRI).
- ❌ Imposer une architecture théorique au lieu de lire l'architecture réelle.
- ❌ Écrire des tests par habitude, non déduits des risques, ou supprimer un test existant parce qu'il ne prouve rien du ticket.
- ❌ Appeler « second ordre » une correction du logiciel : c'est du premier ordre.
- ❌ Laisser l'IA promouvoir ses propres concepts, ou modifier le fichier d'invariants du projet (second ordre non borné).
- ❌ Contourner un garde-fou du projet (hook, gate, invariant) au lieu de le signaler.
- ❌ Affirmer la valeur sans mesure empirique.

---

## 10. Fiche de transformation (modèle de sortie)

Rangée à `docs/demandes/<CLÉ>/fiche-transformation.md` (§ 11.2). La première partie se présente avant toute modification ; la seconde se remplit pendant la transformation.

```markdown
## Fiche de transformation : <CLÉ>

**Synthèse** : une page au plus
**Objectif Macro (d=0, É7)** : ...
**Critères d'acceptation** : <CLÉ>-CA01, <CLÉ>-CA02 ... (provenance de chacun)
**Qualification** : demande remplie et sources (`ticket.toml`, `[ticket.demande]`) ; questions posées et réponses ; confirmation de la composition : nom, date
**Méso-contrats** : principal et compléments, chacun avec son identifiant, son code et ce qu'il porte ; version du référentiel ; options retenues par couche, avec leur rattachement (`ticket.toml`) ; méso-contrats transverses appliqués
**Analyse d'image** : `analyse-image.md`, s'il y a lieu ; questions posées au développeur
**Invariants** : SLA, normes, sécurité ; version lue du fichier d'invariants du projet
**Configuration retenue** : mode ; concepts × poids × paramètres ; profondeur ; niveau de preuve ; justification par la criticité
**Cartographie d'impact** : dépendances explicites et détectées, consommateurs
**Stratégie** : séquence des slots É0 → É7, gate contrats, points de retour arrière
**Tests déduits** : test ↔ critère ou risque

— validation du développeur : nom, date —

**Modifications** : par slot, avec les commits
**Dossier de preuves** : test ↔ critère ou risque ↔ résultat ; gates passées
**Écarts** : lignes ajoutées au registre des écarts
**Boucle de second ordre** : observations É6 et É7, commits de rétroaction, entrées proposed
**Capitalisation** : entrées ajoutées à la base de connaissances
**Indicateurs** : Q, R, T, C, A et leur calcul
```

---

## 11. Entrées, emplacements et démarrage

### 11.1 Entrées

Un ticket : sa capture MHTML, par défaut celle du dossier `IA/` que produit le skill `capture-sprint-jira`, lue sans être modifiée ; ou son texte, collé par le développeur. L'IA en tire le titre, la description, les critères d'acceptation et les commentaires, et signale ce qu'elle n'a pas pu lire. La clé du ticket (`ABCDE-3512`) nomme sa branche, ses commits et sa fiche.

### 11.2 Emplacements dans le dépôt de tickets

| Fichier | Rôle | Qui l'écrit | Emplacement par défaut |
|---|---|---|---|
| dépôts de l'application | les dépôts que le dépôt de tickets nomme, back et front, et leurs chemins (D14) | l'outil `depot-tickets.mjs creer`, que lance le développeur | `docs/c7e/depots.json` |
| réglages de Gemini CLI | les dépôts de l'application dans son espace de travail, `context.includeDirectories` (D14) | l'outil `depot-tickets.mjs creer` ; le reste, le développeur | `.gemini/settings.json` |
| point de reprise | le dépôt de l'application et le commit d'où une installation antérieure a été reprise, et le nombre des événements du registre des concepts que son historique a donnés (D14) | l'outil de la reprise, une fois | `docs/c7e/reprise.json` |
| le skill | méthode, modèles, socle, référentiels | personne après l'installation : il reste identique à la transmission | `.skills/orchestrateur-c7e/`, ou `.gemini/skills/orchestrateur-c7e/` pour un chargement au choix (§ 11.4) ; hors de l'arbre suivi, masqué à Git et lisible par l'IA locale (§ 11.3) |
| invariants du projet | copie remplie de `meso-contrats.md` | le développeur seul | `docs/c7e/meso-contrats.md` |
| registre des écarts | un écart par ligne, avec sa décision ; depuis 3.11.0, les refus de la garde et leurs réponses (D13) | l'IA ajoute des lignes, et l'outil de garde ses refus ; le développeur décide et répond | `docs/c7e/registre-ecarts.md` |
| registre des kits | une ligne par étape du kit dev : remise, validation, application ou échec, retour arrière (D13) | l'outil du kit ; la validation et les déclarations, le développeur seul | `docs/c7e/registre-kits.md` |
| kits du ticket | patch et manifeste `socle-acceptable.kit/1` de chaque kit dev (D13) | l'outil du kit, que l'IA lance ; jamais modifiés après la remise | `docs/demandes/<CLÉ>/kits/dev-<nnn>.patch`, `dev-<nnn>.json` ; `dev-<nnn>-<nom>`, du nom de son dépôt de l'application, quand il y en a plusieurs |
| registre des concepts | bibliothèque de concepts (§ 7.2) | l'IA ajoute des entrées `proposed` ; le développeur promeut | `docs/c7e/concepts.json` |
| journal d'enveloppes de l'orchestrateur, et sa tête | événements du registre des concepts, lignes décidées du registre des écarts, étapes des kits et campagnes de mesure closes, dans l'enveloppe du socle d'observation (D12) | l'outil d'export, que le développeur lance depuis le clone du dépôt Agent2Prompt ; jamais l'IA | `docs/c7e/observations-orchestrateur-c7e.jsonl`, `docs/c7e/observations-orchestrateur-c7e.tete` |
| base de connaissances | conventions, dépendances, échecs récurrents, stratégies efficaces | l'IA ajoute ; le développeur relit | `docs/c7e/connaissances.md` |
| fiche de transformation | une par ticket (§ 10) | l'IA | `docs/demandes/<CLÉ>/fiche-transformation.md` |
| référentiel des méso-contrats | modèle générique de la demande (D11), catégories de tickets, options par couche, transverses (D10) | le développeur, à partir du modèle du module `referentiel` | `docs/c7e/referentiel-meso-contrats.toml` |
| instance du ticket | demande remplie, méso-contrats confirmés, options retenues | l'IA propose ; le développeur confirme la composition à la qualification, puis valide les options avec la fiche | `docs/demandes/<CLÉ>/ticket.toml` |
| analyse d'image | une par ticket qui la demande | l'IA ; validée avec la fiche | `docs/demandes/<CLÉ>/analyse-image.md` |
| images de l'objectif | maquettes ou captures PNG | le développeur ou le PO | `docs/demandes/<CLÉ>/maquettes/` |

Depuis 3.12.0, ces emplacements sont ceux du dépôt de tickets, un dépôt Git du poste, à côté des dépôts de l'application, sans dépôt distant et jamais poussé (D14.INV-2). Les fichiers des systèmes s'y versionnent, sur sa branche d'intégration, celle que lisent les exports, et le développeur les relit ; aucun n'entre dans un dépôt de l'application, qui ne reçoit que le livrable de chaque ticket (D14.INV-1). Le fichier d'invariants du projet peut en fixer d'autres, toujours dans le dépôt de tickets (`meso-contrats.md`, § 6).

### 11.3 Installation, une fois par application

0. Créer le dépôt de tickets de l'application, à côté de ses dépôts, par `depot-tickets.mjs creer` (module `depot-tickets`, section 2) : il nomme les dépôts de l'application dans `docs/c7e/depots.json` et les met dans l'espace de travail de Gemini CLI. Les étapes suivantes se font dans le dépôt de tickets, jamais dans un dépôt de l'application (D14.INV-1).
1. Matérialiser le skill à l'identique de la transmission, hors de l'arbre suivi : dans `.skills/orchestrateur-c7e/` pour un chargement permanent, dans `.gemini/skills/orchestrateur-c7e/` pour un chargement au choix, ou au niveau utilisateur avec le kit `agents-paralleles-gitlab` (§ 11.4). L'installateur du dépôt Agent2Prompt, `tools/installer.mjs`, fait cette étape et la suivante sans IA, et vérifie chaque fichier par son empreinte.
2. Masquer le skill à Git sans le rendre illisible pour l'IA locale. Dans un clone ordinaire, l'outil de lecture de fichiers de Gemini CLI refuse ce qu'exclut `.git/info/exclude` : un skill exclu ainsi ne livre que ce document à l'activation, et ses autres fichiers sont refusés. Ajouter donc à `.git/info/exclude` le dossier du skill et `/.geminiignore`, et à `.geminiignore` une négation par niveau de dossier : `!/.gemini/`, `!/.gemini/skills/` et `!/.gemini/skills/orchestrateur-c7e/` en chargement au choix ; `!/.skills/` et `!/.skills/orchestrateur-c7e/` en chargement permanent. Au niveau utilisateur, hors de tout dépôt, rien n'est à masquer.
3. Copier `meso-contrats.md` à `docs/c7e/meso-contrats.md`, sa section 8 comprise, qui épingle le noyau de l'acceptable ; le développeur remplit les valeurs `ADAPTER`, et l'IA lui liste celles qui restent (D8.INV-1).
4. Écrire le modèle du référentiel des méso-contrats dans `docs/c7e/referentiel-meso-contrats.toml`, à l'identique, et en vérifier l'empreinte (module `referentiel`, § 6) ; le développeur y adapte le modèle générique de la demande, les catégories et les options permises.
5. Confronter le modèle générique de la demande à l'analyse de l'application : proposer au développeur les possibilités de modification à retenir, avec leurs repères dans l'application, à retirer et à ajouter ; il les écrit dans le référentiel (module `qualification`, § 2, D11.INV-5).
6. Créer `docs/c7e/registre-ecarts.md` (modèle à la fin de `meso-contrats.md`), `docs/c7e/concepts.json` (registre de départ, § 7.2) et `docs/c7e/connaissances.md`, vide.
7. Proposer le fichier de démarrage et, pour un chargement au choix, la commande `/c7e` (§ 11.4) ; le développeur les crée.

Depuis 3.11.0, l'IA n'écrit ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale : ce sont des lieux que le noyau de l'acceptable protège (`socle-acceptable:SA3.INV-1`). L'étape 0 revient au développeur, par l'outil du dépôt de tickets, les étapes 1 et 2 à l'installateur du dépôt, les étapes 3, 4 et 7 au développeur, l'IA lui disant quoi copier et ce qui reste à remplir ; l'IA fait les étapes 5 et 6, dans le dépôt de tickets. Une installation antérieure à 3.11.0 gagne la section 8 du modèle, que le développeur recopie dans le fichier d'invariants du projet. Une installation antérieure à 3.12.0, dont le dépôt de l'application suit les fichiers des systèmes, se reprend par `depot-tickets.mjs reprendre` : ils vont au dépôt de tickets, avec le sel et le journal d'enveloppes complété, et le développeur les retire ensuite du dépôt de l'application, par un commit qui reste le sien ; le skill, le fichier de démarrage et les réglages, masqués à Git, s'installent à nouveau, dans le dépôt de tickets (D14.INV-4, module `depot-tickets`, section 5).

### 11.4 Démarrage de l'IA locale

Le skill ne s'applique qu'au choix du développeur (D2.INV-3), selon l'un de deux chargements :

| Chargement | Le choix se fait | Au démarrage, le contexte contient |
|---|---|---|
| permanent | une fois, par l'import du fichier de démarrage | ce document et le fichier d'invariants |
| au choix | à chaque session, au menu ou par la commande `/c7e` | le nom et la description du skill, et le menu |

Le chargement au choix convient dès que toutes les sessions ne traitent pas leurs tickets par la méthode. Ces deux chargements ne sont pas les modes de modulation A, B et C du § 7.1, qui règlent la méthode une fois le skill choisi.

**Chargement permanent.** Le fichier de démarrage importe les deux fichiers :

```markdown
# IA locale du projet

@./.skills/orchestrateur-c7e/SKILL.md
@./docs/c7e/meso-contrats.md

Pour chaque ticket confié, applique l'orchestrateur C7E : qualification et confirmation
du méso-contrat, fiche de transformation, validation par le développeur, puis
transformation par slot.
```

**Chargement au choix.** Le skill est installé comme skill de Gemini CLI, dans `.gemini/skills/orchestrateur-c7e/` : seuls son nom et sa description se chargent au démarrage, le reste à son activation, que Gemini CLI fait confirmer. Le fichier de démarrage propose le choix, sans rien importer du skill :

```markdown
# IA locale du projet

À ton premier message, avant tout autre travail, propose ce choix et attends la réponse :

0. Sans orchestrateur.
1. Avec l'orchestrateur C7E.

- N'active jamais le skill orchestrateur-c7e sans ce choix.
- Avec l'orchestrateur : active le skill et lis docs/c7e/meso-contrats.md ; pour chaque ticket
  confié, commence par le qualifier avec le modèle générique de la demande de
  docs/c7e/referentiel-meso-contrats.toml : pose tes questions et fais confirmer le
  méso-contrat avant tout le reste.
- Sans orchestrateur : n'applique aucune règle du skill.
```

La commande `/c7e` fait le même choix sans passer par le menu, et confie le ticket d'un même geste : `/c7e ABCDE-3512`, ou `/c7e ABCDE-3512 M01` pour imposer le méso-contrat, et `/c7e ABCDE-3655 M04 M01` pour imposer une composition, le principal d'abord ; l'imposition vaut confirmation si elle porte la demande (module `qualification`, § 5). Fichier `.gemini/commands/c7e.toml` :

```toml
description = "Orchestrateur C7E : activer le skill et traiter le ticket donné"
prompt = """
Active le skill orchestrateur-c7e pour la suite de la session.
Fichier d'invariants du projet :
@{docs/c7e/meso-contrats.md}
Référentiel des méso-contrats du projet :
@{docs/c7e/referentiel-meso-contrats.toml}
Commence par qualifier le ticket : modèle générique de la demande, questions,
méso-contrat à confirmer avant tout le reste.
Ticket, et méso-contrats imposés s'ils sont précisés, le principal d'abord : {{args}}
"""
```

- **Dépôt de tickets** : depuis 3.12.0, Gemini CLI se lance dans le dépôt de tickets, où se posent le fichier de démarrage, la commande `/c7e` et le skill ; les dépôts de l'application sont dans son espace de travail, par `context.includeDirectories` de `.gemini/settings.json`, qu'écrit `depot-tickets.mjs creer`, ou par `gemini --include-directories <back>,<front>`. L'IA y lit le code et y écrit le livrable de chaque ticket, rien d'autre (D14.INV-1).
- **Gemini CLI** lit `GEMINI.md` au démarrage : le fichier global, celui du projet et ceux de ses dossiers parents ; il y développe les imports `@chemin`. Un autre nom se déclare dans `context.fileName` de `.gemini/settings.json`, qui accepte une liste, avec la casse exacte du fichier : `{ "context": { "fileName": ["GEMINI.md", "README.md"] } }`. Gemini CLI cherche aussi les fichiers de ce nom dans les dossiers que ses outils lisent : nommé `README.md`, le contexte s'enrichirait des autres `README.md` du projet ; un nom propre à l'IA locale l'évite.
- **Commandes de Gemini CLI** : elles injectent les `@{…}` en respectant les exclusions de Git et `.geminiignore`. Le skill passe par son activation, jamais par une injection : Gemini CLI livre alors ce document et la liste des fichiers du skill, que l'IA lit ensuite, d'où les négations du § 11.3 ; les fichiers de `docs/c7e/` et les images de l'objectif, versionnés, s'injectent.
- **Confiance des dossiers** : quand elle est activée dans Gemini CLI, les skills du workspace ne se chargent que dans un dossier de confiance ; ceux du niveau utilisateur, toujours.
- **Vérifications** : `/memory show` affiche le fichier de démarrage, `/skills list` le skill, `/commands list` la commande ; après une modification, `/memory reload`, `/skills reload` ou `/commands reload`.
- **Autre IA locale** : un outil qui lit un fichier de contexte à son démarrage et en développe les imports `@chemin` s'emploie de la même façon, avec le nom de fichier qu'il attend.
- **Kit `agents-paralleles-gitlab`** : en chargement permanent, le fichier de démarrage se pose à la racine du kit, dossier parent des worktrees, que Gemini CLI lit aussi ; il importe `@./.skills/orchestrateur-c7e/SKILL.md` et `@./main/docs/c7e/meso-contrats.md`, la copie du worktree de référence, jamais celle d'une demande en cours. En chargement au choix, le skill et la commande vont au niveau utilisateur, `~/.gemini/skills/` et `~/.gemini/commands/` : une installation sert tous les worktrees, et les chemins `docs/c7e/…` se lisent dans le worktree où Gemini CLI est lancé. Depuis 3.12.0, ces chemins sont ceux du dépôt de tickets, et un worktree se nomme comme un dépôt de l'application ; le reste de l'articulation avec le kit est à venir (module `depot-tickets`, section 6).
- **Lancement sans interface**, par un outil qui relance Gemini CLI à chaque message : l'outil retient le choix et le rejoue à chaque appel, la confirmation d'activation supposant une interface.
- **Outils de l'orchestrateur** : ils restent dans le clone du dépôt Agent2Prompt. Dans les deux chargements, le fichier de démarrage en donne le chemin, par une ligne `Outils de l'orchestrateur : <clone>/specs/orchestrateur-c7e/outils/` ; l'IA y lance la garde de l'acceptable et le kit dev (module `acceptable`) ; le développeur y crée, vérifie et reprend le dépôt de tickets, par `depot-tickets.mjs` (module `depot-tickets`). Depuis 3.11.1, la garde, le kit dev et l'export partagent le noyau commun `outils/noyau.mjs`, lecture, vérification, confrontation et forme des kits, que le skill racine d'un arbre de skills de ticket recopie à l'identique (generateur-skill-ticket, D10).

Le mode d'emploi du dépôt Agent2Prompt, `docs/orchestrateur-c7e/mode-emploi.md`, détaille ces étapes.

### 11.5 Précédence des règles

1. Le socle, pour tout ce qui traverse la frontière back-front.
2. Les invariants des référentiels Java et Angular, pour tout code produit.
3. Le fichier d'invariants du projet, qui les précise sans les contredire (D8.INV-2).
4. La méthode de ce skill.
5. Les paramètres opérationnels que règle l'IA.

Une contradiction entre deux niveaux se signale et s'inscrit au registre des écarts ; elle ne se tranche pas en silence (D6.INV-3).

---

## 12. Registre des dimensions

| ID | Dimension | Introduite | Statut 3.13.0 | Dépend de | Où |
|---|---|---|---|---|---|
| D1 | Ontologie : cycle 7E, profondeurs du CRI, concepts paramétrables | 3.1 | active | | `SKILL.md`, § 1 |
| D2 | Configuration : matrice d'activation, modes de modulation, choix du démarrage | 3.1 | active | D1 | § 2, § 7.1, § 11.4 |
| D3 | Pipeline par slot et fiche de transformation | 3.1 | active | D1, D2 | § 3, § 10 |
| D4 | Traçabilité Git | 3.1 | active | D3 | § 4 |
| D5 | Gates et tests déduits des risques | 3.1 | active | D3, socle | § 5 |
| D6 | Boucle de second ordre et registre des concepts | 3.1 | active | D3, D5 | § 6, § 7.2 |
| D7 | Valeur annoncée et indicateurs | 3.1 | active | D3 | § 8 |
| D8 | Invariants du projet | 3.1 | active | D1 à D7, socle | `meso-contrats.md` |
| D9 | Campagne de mesure de la valeur | 3.1 | active | D7 | `modules/mesure/SKILL.md` |
| D10 | Référentiel des méso-contrats : catégories de tickets, options par couche, analyse des images de l'objectif | 3.2 | active | D3, D5, D8 | `modules/referentiel/SKILL.md` |
| D11 | Qualification de la demande : modèle générique, questions complémentaires, méso-contrat confirmé à l'ouverture du ticket | 3.3 | active | D3, D10 | `modules/qualification/SKILL.md` |
| D12 | Observation partagée : registre des concepts, registre des écarts et campagnes de mesure closes exportés vers le socle d'observation | 3.6 | active | D6, D9, socle d'observation | `modules/observation/SKILL.md` |
| D13 | Acceptable partagé : actions confrontées au noyau du socle de l'acceptable, refus qui citent leur règle, kit dev pour l'environnement dev | 3.8 | active | D3, D4, D6, D12, socle de l'acceptable | `modules/acceptable/SKILL.md` |
| D14 | Dépôt de tickets : les dépôts de l'application intègres, le dépôt de tickets local qui porte tout ce qu'écrivent les systèmes, sa garde dans chaque outil qui écrit, la reprise | 3.12 | active | D4, D12, D13 | `modules/depot-tickets/SKILL.md` |

La méthode tient en un seul fichier pour se charger au démarrage : D1 à D7 sont décrites dans ce document plutôt que dans des modules séparés ; D8 est le modèle du fichier d'invariants du projet ; D10 et D11, qui se lisent à l'ouverture et à l'analyse de chaque ticket, sont des modules, comme D13, qui se lit au premier lancement, D14, qui se lit à l'installation, et les dimensions D9 et D12, qui ne se lisent qu'à la demande d'une campagne ou d'un export.

## 13. Contrat de version et points d'extension

Le skill suit le contrat de version de `EVOLUTION.md` du dépôt Agent2Prompt. La version 3.0.0, remise par le développeur, est archivée telle quelle avec son fichier d'invariants (`archives/`), comme les versions 3.1.0, 3.2.0, 3.2.1, 3.3.0, 3.4.0, 3.5.0 et suivantes, et le modèle de référentiel remis en 2.0.0. Le socle, le socle d'observation et les deux référentiels sont épinglés dans `manifest.json` ; le socle d'observation y est aussi référencé, à la même version. Le socle de l'acceptable y est inclus et épinglé depuis 3.11.0, D13 active, et référencé à la même version.

Points d'extension, actifs dès 3.1.0 :

- **E1** : chaque fiche consigne la configuration retenue et les indicateurs Q, R, T, C, A avec leur calcul. Depuis 3.9.0, la campagne de mesure (D9) ne les relit pas : son évaluateur mesure Q et R sur ce qui a été livré, et les indicateurs de la fiche restent une auto-évaluation, hors du verdict, sans qu'aucune fiche se réécrive.
- **E2** : un adaptateur de stack est la colonne « Adaptateur par défaut » du § 1.1, le fichier d'invariants du projet, les référentiels de la stack, et les technologies et options du référentiel des méso-contrats ; une autre stack s'ajoute par d'autres fichiers de ce type, sans changer D1 à D7.
- **E3** : le registre des concepts porte `schemaVersion` ; un registre partagé entre projets pourra le lire sans conversion.

Point d'extension, actif dès 3.4.0 :

- **E4** : une option du référentiel peut déclarer des paramètres au choix par ticket (`parametres`), chacun avec ses valeurs, et un méso-contrat les possibilités sans lesquelles il ne convient pas (`possibilites_requises`). Un mécanisme de plus, comme un en-tête de version pour la sélection d'une variante, s'ajoute en valeur d'un paramètre, sans toucher aux autres options ni aux tickets déjà instanciés.

Point d'extension, actif dès 3.5.0 :

- **E5** : un ticket engage une composition de méso-contrats, un principal et des compléments, et chaque option nomme le méso-contrat qui la permet (`meso_contrat`). Un ordre de livraison par méso-contrat, ou une composition propre à un sous-ticket, s'y ajoutera sans changer la règle de choix d'un ticket à un seul méso-contrat.

Point d'extension, actif dès 3.6.0 :

- **E6** : les événements du registre des concepts et les lignes décidées du registre des écarts s'exportent dans l'enveloppe `socle-observation.enveloppe/1` du socle `socle-observation` 1.8.0, selon ses correspondances, que le module `observation` précise pour ces deux registres, sans changer ni ces registres ni leurs droits (D6.INV-2) ; depuis 3.10.0, les campagnes de mesure closes aussi, d'un bloc, selon la correspondance de sa section 6.9 (D12.INV-4) ; depuis 3.11.0, les refus de la garde et leurs réponses, au registre des écarts (section 6.4), et les étapes du kit dev, au registre des kits (section 6.10). Un registre de plus à exporter attend sa correspondance dans une version du socle. Inerte en 3.6, l'export est actif depuis 3.7.0 (D12, scénario R23).

Point d'extension, actif dès 3.8.0 :

- **E7** : les actions à effet extérieur d'un ticket se confrontent, avant leur exécution, au noyau du socle `socle-acceptable` 1.2.0, inclus et épinglé, à la méthode et aux invariants du projet ; un refus cite sa règle et s'inscrit au registre des écarts ; une dérogation, validée par un nom, ne vaut que sur une entrée du projet déclarée dérogeable, jamais sur une règle du noyau ni de la méthode. Réservé en 3.8, actif depuis 3.11.0 (D13, module `acceptable`), avec le kit dev : ce qui ne se fait que dans un kit atteint l'environnement dev par un kit que la fabrication de l'hôte applique, selon le contrat des kits du socle (SA8). Un kit test ou démo, ou un autre environnement, s'ajoutera par une version de l'orchestrateur, sans changer la garde.

Point d'extension, actif dès 3.13.0 :

- **E8** : le contexte d'un ticket se mesure avant son analyse, à l'activation et au plus, contre le budget du ticket, `budget.ticket` du manifeste, 80 000 tokens, que le développeur ajuste sur le poste, pour un ticket ou pour tous (`outils/contexte.mjs`, D11.INV-7) ; l'activation du skill a le sien, `budget.activation`, 25 000 tokens, que le vérificateur du dépôt tient (`EVOLUTION.md`, EV39). Un budget par méso-contrat ou par profondeur s'y ajoutera sans changer la mesure.

## 14. Invariants

**D1 : ontologie**

- **D1.INV-1** : chaque modification du ticket est rattachée à un slot (É1 à É7) et à une profondeur (d=0 à d=3), dans la fiche et dans le message de son commit.
- **D1.INV-2** : les slots É1 à É7 portent les sept termes de l'Axiome 7E, dans leur ordre ; É0, l'Outillage, est une précondition hors axiome, qui ne livre rien.

**D2 : configuration**

- **D2.INV-1** : la fiche déclare le mode, les concepts activés avec leurs poids et leurs paramètres, la profondeur et le niveau de preuve, et justifie cette configuration par la criticité du ticket, selon la grille du fichier d'invariants du projet.
- **D2.INV-2** : dans tous les modes, les invariants du projet, du socle et des référentiels s'appliquent ; un mode ne règle que des paramètres opérationnels.
- **D2.INV-3** : le skill ne s'applique qu'au choix du développeur : en chargement permanent, par l'import de son fichier de démarrage ; en chargement au choix, par sa réponse au menu ou par la commande `/c7e`. Sans ce choix, l'IA n'applique aucune règle du skill et ne l'active pas d'elle-même.

**D3 : pipeline et fiche**

- **D3.INV-1** : aucune modification du code, du schéma ni de la configuration du projet avant que le développeur ait validé la fiche : objectif, critères, invariants, configuration, cartographie d'impact, stratégie et tests déduits.
- **D3.INV-2** : les contrats de niveau d=1, schéma exposé (É1) et contrat OpenAPI (É3), sont validés avant toute implémentation de niveau d=2 ou d=3.
- **D3.INV-3** : à la remise, la fiche est complète (modifications, dossier de preuves, écarts, boucle, capitalisation, indicateurs) et rangée à son emplacement.

**D4 : Git**

- **D4.INV-1** : un ticket a une seule branche, au format du projet, par défaut `<type>/<CLÉ>-<slug>` (agents-paralleles-gitlab:D1.INV-1) ; aucune branche par slot.
- **D4.INV-2** : chaque commit commence par `<CLÉ> : ` ou `<CLÉ> Snn : ` (agents-paralleles-gitlab:D2.INV-2), suivi de l'étiquette `[É<n>-<DOMAINE>]` de son unique slot.
- **D4.INV-3** : l'IA ne pousse pas, ne fusionne pas, ne rebase pas, ne réécrit pas l'historique et ne pose aucun tag ; un refus d'un hook l'arrête et se cite au développeur, sans contournement.

**D5 : gates et tests**

- **D5.INV-1** : chaque test proposé pour le ticket prouve un critère d'acceptation numéroté (agent-tdd-jira:D10.INV-1) ou un risque de la cartographie ; le dossier de preuves relie chaque test à son critère ou à son risque, et à son résultat.
- **D5.INV-2** : les tests sont déduits des risques avant toute modification ; aucun test existant n'est supprimé ni affaibli sans l'accord du développeur.
- **D5.INV-3** : la remise n'a lieu qu'après les gates de la profondeur visée, au niveau de preuve de la criticité : build et tests ciblés à chaque commit ; conformité du contrat, migrations jouées, annulées et rejouées, intégration et sécurité avant la remise.

**D6 : second ordre et registre**

- **D6.INV-1** : une correction du logiciel tirée d'une observation (premier ordre) est un commit de rétroaction qui cite cette observation ; une adaptation de la méthode (second ordre) est une entrée `proposed` du registre des concepts, qui cite l'observation qui la fonde.
- **D6.INV-2** : l'IA ne promeut, ne modifie ni ne retire aucune entrée du registre des concepts, et ne modifie jamais le fichier d'invariants du projet ; seul le développeur le fait, par une revue documentée.
- **D6.INV-3** : tout écart à un invariant s'inscrit au registre des écarts, avec sa décision (respecter, ou dérogation validée par un nom) ; aucun écart n'est corrigé ni toléré en silence.

**D7 : valeur**

- **D7.INV-1** : aucune valeur de la méthode n'est annoncée comme acquise sans une campagne de mesure close (D9) qui l'observe, citée avec sa méthode, ses limites et ses données ; un indicateur non observé, contraire ou indécidable se dit tel, et toute autre valeur annoncée est étiquetée « hypothèse ».
- **D7.INV-2** : chaque indicateur Q, R, T, C et A se calcule selon sa définition, entre 0 et 1, et les poids ω somment à 1.

**D8 : invariants du projet**

- **D8.INV-1** : la copie du projet du fichier d'invariants est lue avant chaque ticket ; une valeur `ADAPTER` restée telle est signalée au développeur avant la fiche, jamais devinée.
- **D8.INV-2** : le fichier d'invariants précise le socle et les référentiels sans les contredire ; une contradiction se signale et s'inscrit au registre des écarts, et le socle l'emporte jusqu'à la décision du développeur.

**D9 : campagne de mesure de la valeur**

- **D9.INV-1** : une campagne suit un plan préenregistré, `docs/c7e/campagnes/<nom>/plan.json`, au format fermé `orchestrateur.campagne/1` : des paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode, l'autre sans, chaque ticket une seule fois, ceux qui les traitent et la version de la méthode ; le développeur le ratifie, nom et date, avant toute évaluation, et sa ratification le scelle par l'empreinte de sa méthode, de ses traitants et de ses paires : un plan changé depuis est refusé, et une campagne qui a une évaluation ne se ratifie plus.
- **D9.INV-2** : chaque ticket du plan a au plus une évaluation, `evaluations/<CLÉ>.md`, au format fermé `orchestrateur.evaluation/1`, datée au plus tôt du jour de la ratification : sa paire, sa condition, son évaluateur, une personne nommée ou un modèle déclaré, et les comptes de Q et de R, mesurés sur ce qui a été livré, jamais lus dans la fiche ; l'évaluateur est indépendant : un modèle diffère de chaque modèle qui a traité un ticket, une personne n'en a traité aucun et n'a pas ratifié le plan.
- **D9.INV-3** : le verdict se rend par indicateur, Q et R, une fois toutes les paires du plan évaluées, et rien avant, ni signe ni verdict : pour chaque paire, le signe de la différence entre le ticket traité avec la méthode et celui traité sans, les égalités et les indicateurs non définis écartés ; l'effet est observé quand la méthode l'emporte dans au moins le nombre de paires qu'exige le test du signe exact, unilatéral, au seuil de 5 %, contraire quand c'est la base, non observé sinon, et indécidable sous dix paires évaluées ; T, C, A et l'indice V des fiches n'y entrent pas.
- **D9.INV-4** : l'outil de la campagne reste dans le clone du dépôt Agent2Prompt : il ne lit que la campagne, ne modifie ni fiche, ni ticket, ni évaluation, et n'écrit que la ratification du plan, à la commande `ratifier`, et `resultat.md`, une fois la campagne close, avec sa méthode, ses limites et ses données ; `verifier` refuse un résultat qui n'est pas celui que l'outil regénère ; il ne commite rien, et l'IA de l'orchestrateur en donne les commandes au développeur sans les lancer.

**D10 : référentiel des méso-contrats**

- **D10.INV-1** : chaque ticket est classé dans un méso-contrat principal du référentiel du projet et, si le principal ne porte pas toute sa demande, dans des compléments, que le développeur confirme ensemble à la qualification (D11) ; l'IA propose ensuite les options dans `ticket.toml`, que le développeur valide avec la fiche ; une possibilité qu'aucune catégorie ne porte, ou un ticket sans principal possible, se signale, sans catégorie inventée.
- **D10.INV-2** : chaque option choisie est rattachée à un méso-contrat de la composition et respecte son empreinte : elle figure parmi les options permises de sa couche dans ce méso-contrat, et aucune n'est rattachée à un méso-contrat sur une couche où il est à l'impact `aucun` ; chaque couche à l'impact `requis` du principal porte au moins une option qui lui est rattachée, et chaque complément au moins une ; les méso-contrats transverses des couches touchées par la composition s'appliquent d'office.
- **D10.INV-3** : chaque option retenue apporte aux tests déduits les preuves que le référentiel lui associe, reliées à un critère ou à un risque.
- **D10.INV-4** : une option front qui désigne une image PNG de l'objectif et en demande l'analyse donne lieu à `analyse-image.md`, rédigée avant la fiche et validée avec elle ; chaque élément de l'image y est rattaché à une option ou posé en question, et les tailles et couleurs lues sur l'image y sont des estimations.
- **D10.INV-5** : `ticket.toml` épingle la version du référentiel qu'il suit ; l'IA ne modifie jamais le référentiel du projet : une catégorie ou une option nouvelle se propose au développeur, qui seul l'ajoute.
- **D10.INV-6** : une variante de représentation laisse la réponse actuelle de l'opération inchangée pour toute requête qui ne la sélectionne pas ; le champ retiré est absent de la variante, et non pas `null` ; la date-heure qui le résume suit le format Instant du socle et se calcule en base sans charger les éléments ; le remplacement de la réponse actuelle n'est retenu que pour une opération dont la version d'API n'est pas publiée, sinon il est refusé avec la règle du socle (SC1.INV-2).

**D11 : qualification de la demande**

- **D11.INV-1** : à l'ouverture d'un ticket, la qualification précède toute autre étape : l'IA range la demande du ticket dans le modèle générique de la demande du référentiel, combinaison de possibilités de modification de l'application, et en déduit la composition de méso-contrats par la règle de choix, avant de lire le code, de cartographier l'impact ou de rédiger la fiche.
- **D11.INV-2** : l'intention et chaque possibilité de la demande remplie portent leur réponse, `oui`, `non` ou `inconnu` pour une possibilité, et la source de toute réponse autre qu'`inconnu`, dans le ticket ou dans une réponse du développeur ; rien n'est rempli par supposition ; une possibilité `inconnu` dont la réponse changerait la composition ou ses options, ou une égalité entre principaux ou entre ensembles de compléments, devient une question au développeur, posée avec les autres.
- **D11.INV-3** : la composition proposée, principal et compléments, justifiée par les empreintes, est confirmée par le développeur avant toute autre étape ; une composition imposée par le développeur vaut confirmation si elle porte la demande remplie selon la règle de choix.
- **D11.INV-4** : `ticket.toml` garde la demande remplie, avec ses sources, et la composition confirmée ; si l'analyse montre ensuite que la demande sort des empreintes, l'IA revient à la qualification et fait confirmer une autre composition, sans en changer d'elle-même.
- **D11.INV-5** : les possibilités du modèle se fondent sur l'analyse de l'application : à l'installation, l'IA propose celles qui s'appliquent, avec leurs repères, celles à retirer et celles qui manquent, rattachées à une couche et à une option ; le développeur seul les écrit dans le référentiel.
- **D11.INV-6** : chaque complément se justifie par au moins une possibilité à `oui` que le principal ne porte pas ; les compléments sont en plus petit nombre possible, et la qualification nomme pour chacun les possibilités qui le justifient ; un ticket que le principal porte en entier n'a aucun complément.
- **D11.INV-7** : avant l'analyse, le contexte du ticket se mesure contre son budget, celui du manifeste ou celui que le développeur règle sur le poste, `--budget` pour ce ticket ou `C7E_BUDGET_TICKET` pour tous, par un outil qui ne fait que lire (`outils/contexte.mjs`) ; au-delà, l'IA le dit, avec ce qui pèse le plus, et propose de réduire le périmètre du ticket, de le découper ou de relever son budget ; elle attend le choix du développeur et n'en change rien d'elle-même.

**D12 : observation partagée**

- **D12.INV-1** : l'export lit le registre des concepts, dans son historique Git au premier parent de la branche d'intégration du dépôt de tickets, depuis 3.12.0, le registre des écarts, refus de la garde et réponses compris, le registre des kits et, depuis 3.10.0, les campagnes de mesure, à leur dernier commit, sans rien modifier, ni registre, ni campagne, ni historique ; il n'écrit dans le dépôt de tickets que le journal d'enveloppes de l'orchestrateur, `docs/c7e/observations-orchestrateur-c7e.jsonl`, et sa tête ; chaque événement du registre des concepts, chaque ligne décidée du registre des écarts et, d'une campagne close, chaque indicateur défini d'une évaluation et chaque verdict y devient une enveloppe, selon les correspondances du socle d'observation et les précisions du module `observation` ; l'outil reste dans le clone du dépôt Agent2Prompt : l'IA n'exporte pas d'elle-même, elle donne la commande au développeur, qui la lance.
- **D12.INV-2** : l'orchestrateur exporte avec le sel de l'instance, gardé dans le répertoire Git commun du dépôt de tickets et partagé avec les autres systèmes qui y exportent, comme le générateur de skills de ticket : une instance, une identité ; sans ce sel, tout journal d'enveloppes du projet arrête l'export, comme un sel étranger à l'un d'eux, au lieu qu'un nouveau sel change l'identité de l'instance ; le sel n'est jamais versionné, affiché, exporté ni passé en argument.
- **D12.INV-3** : l'export est incrémental et idempotent : un événement ou une ligne déjà exportés, reconnus par leur format et leur numéro, ne le sont pas une seconde fois, et un export sans nouveauté laisse le journal et sa tête identiques, octet pour octet ; une ligne d'un registre, un historique du registre des concepts ou une campagne réécrits depuis leur export l'arrêtent, sans rien écrire, comme une réponse qui ne vise pas un refus antérieur, une seconde réponse, une dérogation à une règle du dépôt ou une étape de kit hors de son ordre. Depuis un point de reprise (D14.INV-4), l'historique du registre des concepts se lit à partir du commit qui l'a posé : les événements d'avant, vérifiés contre l'historique du dépôt de l'application et complétés à la reprise, ne se recalculent plus, et le journal chaîné les garde ; les suivants se numérotent après eux.
- **D12.INV-4** : une campagne de mesure ne s'exporte qu'une fois close, son plan ratifié, chaque ticket évalué et son résultat, celui que regénère `campagne.mjs`, commité : d'un bloc, chaque indicateur défini de chaque évaluation, puis le verdict de chaque indicateur, à la version de la méthode évaluée ; une campagne en cours ne laisse rien voir de ses signes, une campagne fautive arrête l'export, et ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur, ni nom de campagne ne sortent en clair.

**D13 : acceptable partagé**

- **D13.INV-1** : le fichier d'invariants du projet épingle le noyau inclus du socle de l'acceptable par sa version et l'empreinte de son bloc `noyau` ; l'outil de garde le vérifie au début de chaque session, et un écart l'arrête ; sans le clone du dépôt, où reste l'outil, l'IA le déclare au développeur, et sa garde passe à la consigne. Les entrées du projet ajoutent au noyau et à la méthode, sans en retirer ni en affaiblir aucune.
- **D13.INV-2** : toute action à effet extérieur d'un ticket est confrontée avant son exécution au noyau, à la méthode et au projet : par l'outil de garde pour les commandes, les écritures, les intentions nommées et les leçons, que la consigne appelle, ou, sans le clone, par la consigne seule, aux mêmes listes. Une entrée `horsKit` est refusée comme action directe. Un refus cite ses règles, celles du noyau en tête, et écrit sa ligne au registre des écarts.
- **D13.INV-3** : seul un humain répond à un refus, par une ligne qui le cite ; une dérogation n'est admise que sur des entrées du projet déclarées dérogeables, l'action passant une fois ; un faux refus laisse l'action refusée ; aucune règle du noyau ni de la méthode ne se déroge.
- **D13.INV-4** : un kit dev n'est remis qu'après sa confrontation, avec son manifeste `socle-acceptable.kit/1` à l'empreinte de son patch ; seul le développeur le valide à cette empreinte et déclare son application, son échec ou son retour arrière, consignés au registre des kits ; un patch modifié après sa validation n'est plus le kit validé ; aucune IA n'applique un kit.

**D14 : dépôt de tickets**

- **D14.INV-1** : les dépôts de l'application, objets des tickets, restent intègres : un système n'y écrit que le livrable d'un ticket, son code et ses tests, sur la branche du ticket, et jamais un fichier des systèmes, `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`, ni le skill, ni un fichier de l'IA locale ; la garde refuse à l'IA ces écritures, au lieu `application-hors-livrable` ; le dépôt de tickets et eux se placent côte à côte, aucun dans l'arbre de l'autre.
- **D14.INV-2** : le dépôt de tickets, un par application, son back et son front ensemble, est un dépôt Git du poste, reconnu par `docs/c7e/depots.json`, sans dépôt distant et jamais poussé ; il porte tous les fichiers des systèmes et leurs commits, le skill installé, les réglages de Gemini CLI, qui s'y lance avec les dépôts de l'application dans son espace de travail, et le sel de l'instance ; la garde refuse à l'IA toute commande `git remote`.
- **D14.INV-3** : chaque outil qui écrit, l'export, le kit, la garde de l'acceptable et la campagne, vérifie d'abord le dépôt de tickets, et s'arrête sans rien écrire hors de Git, avec un dépôt distant, sans `docs/c7e/depots.json` bien formé, avec un dépôt de l'application introuvable, hors de Git ou dans l'arbre de l'autre, ou qui suit ou porte un fichier des systèmes ; au début de chaque session, la vérification de l'acceptable commence par elle.
- **D14.INV-4** : la reprise ne change rien dans le dépôt de l'application : elle recopie dans le dépôt de tickets ses fichiers des systèmes, tous commités, tels que son dernier commit les porte, et le sel de l'instance ; le journal d'enveloppes de l'orchestrateur, vérifié et complété depuis l'historique du dépôt de l'application ; le point de reprise, qui nomme ce dépôt, son commit et le nombre des événements du registre des concepts exportés ; elle ne recouvre rien, ne reprend le registre des concepts qu'une fois et refuse deux sels ; le retrait de ces fichiers du dépôt de l'application est un commit du développeur.

## 15. Scénarios de recette

Les scénarios R1 à R35 et les critères d'acceptation du skill sont dans le module `recette` : ils se rejouent avec le développeur à l'installation, puis à chaque version, et ne se lisent qu'à ces moments.

## 16. Filiation

D'où vient la méthode, la version 3.0.0 remise par le développeur et ce que chaque version a corrigé, est dans le module `filiation`, lu sur demande.

## 17. Journal de révision

Le journal entier, une entrée par version, de la plus ancienne à la plus récente, est dans `JOURNAL.md`, transmis avec le skill et lu sur demande : ce point d'entrée n'en garde que l'entrée de sa version, à l'identique (`EVOLUTION.md`, section 7).

**3.13.0** (2026-12-14) : point d'extension E8, le budget de contexte, jalon L2, deuxième livraison, P4 de l'analyse du dépôt du 12 décembre 2026 (`EVOLUTION.md` 1.4.0, EV39). Le contexte à l'activation se réduit : les sections 15 et 16, les scénarios de recette et la filiation, passent dans les modules `recette` et `filiation`, hors de toute dimension, lus l'un à l'installation et à chaque version, l'autre sur demande ; le journal de révision passe dans `JOURNAL.md`, lu sur demande ; le corps activé perd environ 62 400 caractères, près de la moitié. Le manifeste déclare le budget du skill : 25 000 tokens à l'activation, 80 000 pour un ticket. D11.INV-7 : avant l'analyse, le contexte du ticket se mesure contre son budget, celui du manifeste ou celui que le développeur règle sur le poste, `--budget` pour un ticket ou `C7E_BUDGET_TICKET` pour tous, par `outils/contexte.mjs`, qui ne fait que lire ; au-delà, l'IA propose de réduire le périmètre du ticket, de le découper ou de relever son budget, et attend le choix du développeur. Étape 5 de la qualification (section 3), scénario R35, consigne de transmission ; cinquante invariants. Décisions ratifiées avant la rédaction : plan du jalon L2, les options 3 et 1 du comparatif de P4 pour l'orchestrateur, en une version, et l'option 4, son budget, 25 000 tokens à l'activation et 80 000 pour un ticket, ajustables sur le poste. Archive : `archives/SKILL-v3.12.3.md`.
<<<FIN SKILL.md>>>

<<<FICHIER JOURNAL.md>>>
# Journal de révision de l'orchestrateur C7E

Une entrée par version, de la plus ancienne à la plus récente. Le point d'entrée, `SKILL.md`, garde celle de sa version, à l'identique ; les versions précédentes du skill restent au dépôt, archivées, chacune avec sa transmission.

**3.0.0** : version remise par le développeur le 31 octobre 2026, hors dépôt, avec son fichier `meso-contrats.md`. Archives : `archives/SKILL-v3.0.0.md` et `archives/meso-contrats-v3.0.0.md`.

**3.1.0** (2026-10-31) : première version du dépôt. Méthode corrigée (section 16) et formalisée : dimensions D1 à D8 actives, D9 (campagne de mesure de la valeur) réservée ; points d'extension E1 à E3 ; vingt invariants et dix scénarios de recette. Socle back-front 1.0.1 épinglé ; experts `java` 1.1.1 et `angular` 1.0.1 inclus comme référentiels ; conventions Git alignées sur `agents-paralleles-gitlab` 1.0.1 et `agent-tdd-jira` 1.3.2. Fichier d'invariants aligné sur le socle et sur les référentiels.

**3.2.0** (2026-10-31) : dimension D10 active, le référentiel des méso-contrats : modèle à installer dans le projet, catégories M01 à M03 et transverses T01 à T03, options au choix par couche, analyse des images PNG de l'objectif, `ticket.toml` par ticket ; invariants D10.INV-1 à D10.INV-5. Démarrage au choix du développeur (D2.INV-3) : chargement permanent ou au choix, menu et commande `/c7e`. Scénarios R11 à R14 ; vingt-six invariants. Archives : `archives/SKILL-v3.1.0.md` ; modèle de référentiel remis, `archives/referentiel-meso-contrats-v2.0.0.toml`.

**3.2.1** (2026-11-01) : correctif de l'installation (section 16). Le skill est masqué à Git et reste lisible par l'IA locale : exclusion locale et négations dans `.geminiignore`, une par niveau de dossier, car l'outil de lecture de Gemini CLI refuse les fichiers qu'exclut `.git/info/exclude` d'un clone ordinaire. Installateur du dépôt Agent2Prompt reconnu par la consigne ; confiance des dossiers ; scénario R15. Invariants inchangés. Archive : `archives/SKILL-v3.2.0.md`.

**3.3.0** (2026-11-01) : dimension D11 active, la qualification de la demande (section 16). À l'ouverture de chaque ticket, avant tout le reste, la demande du ticket est rangée dans le modèle générique de la demande du référentiel, une combinaison de possibilités de modification de l'application établies à son analyse ; les questions que le ticket laisse ouvertes sont posées au développeur ; le méso-contrat que retient la règle de choix est confirmé avant l'analyse. Module `qualification` ; modèle du référentiel 3.1.0, avec la section 0, quinze possibilités pour la pile PostgreSQL, Java et Angular, `[ticket.demande]` et quatre règles de validation de plus. Invariants D11.INV-1 à D11.INV-5 ; D10.INV-1 renforcé ; trente et un invariants. Scénarios R16 à R18, R13 revu. Archive : `archives/SKILL-v3.2.1.md`.

**3.4.0** (2026-11-01) : point d'extension E4, les paramètres d'option au choix par ticket et les possibilités requises d'un méso-contrat (section 16). Catégorie M04, variante de représentation d'une ressource : depuis l'URI d'une opération, une variante de son type de réponse sans un champ liste ou record, et une variante à la même URI où ce champ est remplacé par la date-heure de son dernier enregistrement ; le champ, servi par son URI existante, et la date-heure tenus à jour en temps réel. Option `representations` avec ses paramètres (mécanisme de sélection, exposition de la variante sans champ) et ses preuves ; option `evenements` (WebSocket STOMP, courtier simple ou relais) ; possibilités `variante_representation` et `temps_reel` ; modèle du référentiel 3.2.0, dix-sept possibilités, quinze règles de validation ; second exemple d'instance. Socle back-front 1.1.0 épinglé, SC7 active ; fichier d'invariants du projet complété (événements temps réel, courtier). Invariant D10.INV-6 ; trente-deux invariants. Scénarios R19 et R20. Archive : `archives/SKILL-v3.3.0.md`.

**3.5.0** (2026-11-01) : point d'extension E5, la composition de méso-contrats (section 16). Un ticket engage un méso-contrat principal, qui porte le plus de sa demande, et au besoin des compléments, en plus petit nombre, pour les possibilités qu'il ne porte pas ; chaque option est rattachée au méso-contrat qui la permet, et une couche à l'impact `aucun` dans l'un peut être couverte par un autre. Règle de choix et règles de validation réécrites, modèle du référentiel 3.3.0, `complements` dans `ticket.toml`, troisième exemple d'instance ; composition imposée par `/c7e`. D10.INV-1, D10.INV-2, D11.INV-3 et D11.INV-4 remplacés pour la composition ; D11.INV-6 ; trente-trois invariants. Scénarios R21 et R22, R13 revu. Archive : `archives/SKILL-v3.4.0.md`.

**3.5.1** (2026-11-02) : correctif. Les mentions d'IA locales autres que Gemini CLI sont retirées, à la demande du développeur, pour que Gemini CLI ne lise que des consignes qui le concernent : la cible du manifeste devient « Gemini CLI ou équivalent », et le § 11.4 décrit tout autre outil sans le nommer. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.5.0.md`.

**3.5.2** (2026-11-06) : correctif. Référence à agent-tdd-jira 1.3.3, dont seule la référence à agent2test change ; les conventions Git et la numérotation des critères reprises par l'orchestrateur sont identiques. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.5.1.md`.

**3.5.3** (2026-11-07) : correctif. Référence à agent-tdd-jira 1.3.4, dont seule la référence à agent2test change ; les conventions Git et la numérotation des critères reprises par l'orchestrateur sont identiques. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.5.2.md`.

**3.6.0** (2026-11-24) : dimension D12 réservée, l'observation partagée (section 16) : le registre des concepts et le registre des écarts pourront s'exporter dans l'enveloppe du socle `socle-observation` 1.0.0, référencé par le manifeste ; point d'extension E6 ; module `observation`. Scénario R23, qui vérifie l'inertie. Aucun invariant ajouté ni modifié ; trente-trois invariants. Archive : `archives/SKILL-v3.5.3.md`.

**3.6.1** (2026-11-24) : correctif. Référence au socle `socle-observation` 1.1.0, qui ajoute le champ facultatif `source.journal` pour désigner sans ambiguïté l'enregistrement source d'une enveloppe, et que le générateur de skills de ticket inclut désormais ; les correspondances du registre des concepts et du registre des écarts ne changent pas, et le socle précise seulement la date d'un événement du registre des concepts, celle du commit qui le porte. D12 reste réservée ; aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.6.0.md`.

**3.7.0** (2026-11-24) : dimension D12 active, l'observation partagée, jalon J1c du passage du dépôt au troisième ordre (section 16). Outil `outils/observation.mjs`, lancé par le développeur depuis le clone du dépôt Agent2Prompt : `exporter`, `verifier`, `etat` ; il traduit les événements du registre des concepts, lus dans son historique Git, et les lignes décidées du registre des écarts dans le journal d'enveloppes de l'orchestrateur, `docs/c7e/observations-orchestrateur-c7e.jsonl`, en ajout seul et chaîné, avec sa tête, sans texte ni référence en clair, avec le sel de l'instance que partage le générateur de skills de ticket. Le socle `socle-observation` 1.1.0 est inclus dans la transmission, épinglé, et toujours référencé ; ses sept invariants entrent en vigueur dans l'orchestrateur, prouvés par sa recette, avec D12.INV-1 à D12.INV-3 ; trente-six invariants. Module `observation` réécrit, avec les précisions des correspondances ; point d'extension E6, scénario R23 et emplacement du journal (§ 11.2) à jour ; recette `tests/observation.test.mjs` et sa CI. Les skills de ticket recopient les trois invariants de plus ; aucune section de la méthode qu'ils recopient ne change. Décisions ratifiées avant la rédaction : outil propre (C1), événements lus dans l'historique Git (C2), journal propre et sel partagé (C3), confrontation par invariant dans l'observatoire (C4). Archive : `archives/SKILL-v3.6.1.md`.

**3.8.0** (2026-11-24) : dimension D13 réservée, l'acceptable partagé, jalon J3a du passage du dépôt au troisième ordre (section 16) : les actions à effet extérieur d'un ticket se confronteront au noyau du socle `socle-acceptable` 1.0.0, référencé par le manifeste ; point d'extension E7 ; module `acceptable`. Scénario R24, qui vérifie l'inertie. Référence à agent-tdd-jira 1.3.5, dont seule la référence à Agent2Test change ; les conventions Git et la numérotation des critères reprises par l'orchestrateur sont identiques. Aucun invariant ajouté ni modifié ; trente-six invariants. Archive : `archives/SKILL-v3.7.0.md`.

**3.8.1** (2026-11-24) : correctif, jalon J3b du passage du dépôt au troisième ordre (section 16). Référence au socle `socle-acceptable` 1.0.1, qui interdit toute dérogation à une règle du noyau ; E7 et le module `acceptable` le reprennent, et D13 reste réservée. Référence à agent-tdd-jira 1.3.6, dont seule la référence à Agent2Test change ; les conventions Git et la numérotation des critères reprises par l'orchestrateur sont identiques. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.8.0.md`.

**3.8.2** (2026-11-25) : correctif, jalon J3c du passage du dépôt au troisième ordre (section 16). Socle `socle-observation` 1.2.0, inclus et référencé : il ajoute la correspondance des rubriques `acceptable` du binôme, que l'observatoire exporte pour lui, sans changer celles du registre des concepts et du registre des écarts, ni ses invariants ; l'export de l'orchestrateur (D12) ne change pas. Référence à agent-tdd-jira 1.3.7, dont seule la référence à Agent2Test change. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.8.1.md`.

**3.8.3** (2026-11-25) : correctif, jalon J3d du passage du dépôt au troisième ordre (section 16). Référence au socle `socle-acceptable` 1.1.0, qui décrit le contrat des kits (SA8) : un kit confronté au noyau par le système qui le produit, validé par un humain à son empreinte, appliqué par la fabrication de l'hôte, son application déclarée et consignée ; E7 et le module `acceptable` le citent, et D13 reste réservée : l'orchestrateur ne produit aucun kit. Référence à agent-tdd-jira 1.3.8, dont seule la référence à Agent2Test change. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.8.2.md`.

**3.8.4** (2026-11-25) : correctif, jalon J3e du passage du dépôt au troisième ordre (section 16). Socle `socle-observation` 1.3.0, inclus et référencé : il ajoute la correspondance des rubriques `kits` du binôme, que l'observatoire exporte pour lui, et la nature d'ancre `kit`, sans changer celles du registre des concepts et du registre des écarts, ni ses invariants ; l'export de l'orchestrateur (D12) ne change pas, ni son outil, dont seul l'en-tête cite la 1.3.0. Référence à agent-tdd-jira 1.3.9, dont seule la référence à Agent2Test change. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.8.3.md`.

**3.8.5** (2026-11-25) : correctif, jalon J4 réduit du passage du dépôt au troisième ordre (section 16). Socle `socle-observation` 1.4.0, inclus et référencé : il ajoute le champ facultatif `mesure` à l'enveloppe et la correspondance de la rubrique `points` des livrables d'Agent2Dev, que l'observatoire exporte pour le binôme, sans changer celles du registre des concepts et du registre des écarts, ni ses invariants. L'outil d'export connaît le champ `mesure`, au schéma fermé, et le refuse dans ses propres enveloppes, aucune de ses correspondances n'en portant ; son export (D12) ne change pas. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v3.8.4.md`.

**3.8.6** (2026-11-26) : correctif, jalon J5a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), la révision des formes propres. Socle `socle-acceptable` 1.2.0, référencé : son noyau, qui ne change pas, se révise désormais selon `EVOLUTION.md`, section 10.7, une révision n'y faisant qu'ajouter ; D13 reste réservée, et E7 cite la 1.2.0. Méthode agent-tdd-jira 1.3.10, dont seule la référence à Agent2Test change. Aucune dimension ni aucun invariant modifié ; l'outil d'export ne change pas. Archive : `archives/SKILL-v3.8.5.md`.

**3.8.7** (2026-11-26) : correctif, jalon J5b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.7), la révision dans l'instance. Socle `socle-observation` 1.5.0, inclus et épinglé : il ajoute la correspondance des révisions de la constitution du binôme (section 6.8), le sujet `observateur-externe` et l'ancre `constitution`, sans rien changer aux correspondances des deux registres de l'orchestrateur ; E6 et le module `observation` citent la 1.5.0. Méthode agent-tdd-jira 1.3.11, dont seule la référence à Agent2Test change. Aucune dimension ni aucun invariant modifié ; l'outil d'export ne change que son commentaire d'en-tête. Archive : `archives/SKILL-v3.8.6.md`.

**3.9.0** (2026-11-28) : dimension D9 active, la campagne de mesure de la valeur, jalon J4a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), la campagne. Module `mesure` récrit, outil `outils/campagne.mjs`, dans le clone du dépôt, et sa recette. Un plan préenregistré, `docs/c7e/campagnes/<nom>/plan.json`, au format fermé `orchestrateur.campagne/1` : des paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode, l'autre sans, ceux qui les traitent et la version de la méthode, que le développeur ratifie par la commande `ratifier`, qui le scelle par une empreinte avant toute évaluation. Une évaluation par ticket, `evaluations/<CLÉ>.md`, au format fermé `orchestrateur.evaluation/1`, par un évaluateur indépendant, une personne ou un autre modèle, qui mesure Q et R sur ce qui a été livré, jamais dans la fiche. Un verdict par indicateur, par le test du signe exact, unilatéral, au seuil de 5 %, une fois toutes les paires évaluées, rien avant ; indécidable sous dix paires ; `mesurer --ecrire` écrit `resultat.md`, au format `orchestrateur.resultat/1`, que `verifier` exige identique à sa regénération. D7.INV-1 révisé : une valeur ne s'annonce acquise que pour un indicateur qu'une campagne close observe. E1 précisé : la campagne ne relit pas les indicateurs des fiches, auto-évaluation hors du verdict. Invariants D9.INV-1 à D9.INV-4 ; scénario R9 étendu, scénarios R25 et R26. Liste des fichiers : socle d'observation à sa version épinglée, 1.5.0. L'export du verdict vers le socle d'observation attend le jalon J4b. Décisions ratifiées avant la rédaction : plan du jalon J4 complet, C1 à C4. Archive : `archives/SKILL-v3.8.7.md`.

**3.10.0** (2026-11-29) : jalon J4b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), la boucle du deuxième couplage. Socle `socle-observation` 1.6.0, inclus et épinglé : sa correspondance nouvelle, section 6.9, fait sortir les campagnes de mesure. L'export (D12) lit les campagnes au dernier commit, avec les règles de `campagne.mjs`, et n'en fait sortir une qu'une fois close, son plan ratifié, chaque ticket évalué et son résultat commité, identique à sa regénération : d'un bloc, une observation par indicateur défini de chaque évaluation, au sujet de son évaluateur, `evaluateur` pour une personne, `observateur-externe` pour un modèle, de nature sa condition, avec la mesure `milliemes` ; puis le verdict de Q et celui de R, de l'orchestrateur, avec la mesure `paires-evaluees` ; à la version de la méthode évaluée, ancrées à la campagne par l'empreinte salée de son nom. Une campagne en cours ne laisse rien voir de ses signes ; une campagne fautive, une source illisible, arrête l'export ; une campagne exportée qui change ensuite aussi. `etat` dit chaque campagne : close, exportée ou à exporter, en cours avec son avancement, sans résultat, non ratifiée ou fautive. `campagne.mjs` lit ses fichiers par un lecteur, sur le disque par défaut, celui des fichiers commités pour l'export. D12.INV-1 et D12.INV-3 étendus aux campagnes, invariant D12.INV-4 ; E6 et le protocole de mesure le disent. Décisions ratifiées avant la rédaction : plan du jalon J4b, B1 à B4.

**3.11.0** (2026-11-29) : dimension D13 active, l'acceptable partagé, jalon J3f du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), première moitié de « l'acceptable partout ». Socle `socle-acceptable` 1.2.0, inclus et épinglé ; `socle-observation` 1.7.0, inclus et épinglé. Le fichier d'invariants du projet gagne sa section 8, un bloc `orchestrateur.acceptable/1` qui épingle le noyau par sa version et l'empreinte de son bloc, nomme les chemins de ses lieux et ajoute les entrées du projet, `derogeable: true` pour celles qui se dérogent. Module `acceptable` récrit, outils `outils/acceptable.mjs` et `outils/kit.mjs`, dans le clone du dépôt, et leur recette. La garde vérifie l'épinglage au début de chaque session ; avant chaque action à effet extérieur, elle confronte commandes, écritures, intentions nommées et leçons au noyau, aux entrées de la méthode, les opérations Git que D4.INV-3 laisse au développeur, et à celles du projet ; un refus cite ses règles, celles du noyau en tête, et s'inscrit au registre des écarts, décision « refus ». Le développeur y répond par une ligne de plus, dérogation sur des entrées du projet déclarées dérogeables seulement, ou faux refus, l'action restant refusée. Ce qui ne se fait que dans un kit atteint l'environnement dev par le kit dev : patch des commits du ticket, hors de `docs/c7e/` et du dossier des kits, confronté, avec son manifeste `socle-acceptable.kit/1`, remis au registre des kits, `docs/c7e/registre-kits.md`, validé à son empreinte et déclaré par le développeur ; la fabrication de l'hôte l'applique, et ne change pas. L'export (D12) fait sortir refus, réponses et étapes du kit, selon les sections 6.4 et 6.10 du socle d'observation. Installation : l'IA n'écrit ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale ; les étapes 1 et 2 reviennent à l'installateur, 3, 4 et 7 au développeur ; le fichier de démarrage donne le chemin des outils. Invariants D13.INV-1 à D13.INV-4 ; D12.INV-1 et D12.INV-3 étendus ; E6 et E7 récrits ; scénario R24 récrit, R27 à R30 ajoutés. Décisions ratifiées avant la rédaction : plan du jalon J3f, G1 à G4. Archive : `archives/SKILL-v3.10.0.md`.

**3.11.1** (2026-11-30) : correctif, jalon J3g du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.8), seconde moitié de « l'acceptable partout ». Le noyau commun de la garde, du kit dev et de l'export passe dans un module sans registre ni système, `outils/noyau.mjs` : lecture du socle inclus et du bloc du projet, vérification de l'épinglage, lecture d'une ligne de commande, confrontation, patch d'un kit et sa confrontation, manifeste `socle-acceptable.kit/1`, ordre des étapes d'un kit. `acceptable.mjs`, `kit.mjs` et `observation.mjs` l'importent, sans changement de comportement : la recette, inchangée, le prouve. Le skill racine d'un arbre de skills de ticket en porte une copie identique (generateur-skill-ticket 1.8.0, D10). Socle `socle-observation` 1.8.0, inclus et épinglé : sa section 6.1 s'étend aux refus, aux réponses et aux kits d'un arbre, sans rien changer à ce que l'orchestrateur exporte. Archive : `archives/SKILL-v3.11.0.md`.

**3.11.2** (2026-12-05) : correctif, jalon J4c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.6), les signaux des experts. Référentiel java monté en 1.2.0, référence et inclusion (`references/java.md`) : sa dimension D9, nouvelle, la suite de la revue, ne touche aucun invariant que l'orchestrateur cite. Référence à agent-tdd-jira 1.3.12, même correctif. Aucune dimension ni aucun invariant modifié ; outils inchangés. Archive : `archives/SKILL-v3.11.1.md`.

**3.12.0** (2026-12-09) : dimension D14 active, le dépôt de tickets, jalon J2c, première de ses trois livraisons (section 16). Les dépôts de l'application, back et front, objets des tickets, ne reçoivent que le livrable de chaque ticket ; tout ce qu'écrivent les systèmes va au dépôt de tickets de l'application, un dépôt Git du poste, à côté d'eux, sans dépôt distant, reconnu par `docs/c7e/depots.json`, où Gemini CLI se lance, les dépôts de l'application dans son espace de travail. Module `depot-tickets` ; outils `outils/depots.mjs`, la garde du dépôt de tickets, et `outils/depot-tickets.mjs`, `creer`, `verifier` et `reprendre`, et leur recette. L'export, le kit, la garde de l'acceptable et la campagne passent d'abord cette garde ; la garde gagne deux entrées propres à l'orchestrateur, l'écriture au lieu `application-hors-livrable` et `git remote`, que le noyau commun ne porte pas ; le kit lit la branche du ticket dans le dépôt de l'application que nomme `--depot`, et s'écrit dans le dépôt de tickets, `dev-<nnn>-<nom>` quand il y en a plusieurs ; l'export lit l'historique du dépôt de tickets, depuis le point de reprise `docs/c7e/reprise.json` quand une reprise l'a posé. Installation une fois par application, son étape 0 ; emplacements, démarrage et fichier d'invariants du projet ; modules `acceptable` et `observation`. Invariants D14.INV-1 à D14.INV-4 ; D12.INV-1 à D12.INV-3 précisés, sans rien en retirer ; scénarios R31 à R34 ; quarante-neuf invariants. Archive : `archives/SKILL-v3.11.2.md`.

**3.12.2** (2026-12-11) : correctif, jalon J2c, deuxième livraison, celle du générateur de skills de ticket, venue après la troisième. La limite du module `depot-tickets` dit que le générateur 1.9.0 reprend désormais la règle, par sa dimension D12 : ses outils et la garde de ses arbres passent `outils/depots.mjs`, qu'il recopie à l'identique dans le skill racine de chaque arbre, et ses skills de ticket appliquent sa règle au lieu de recopier les invariants de D14. Aucune dimension ni aucun invariant modifié ; outils inchangés. Archive : `archives/SKILL-v3.12.1.md`.

**3.12.1** (2026-12-10) : correctif, jalon J2c, troisième livraison, passée avant la deuxième. Référence à agent-tdd-jira 1.4.0, qui reprend la règle du dépôt de tickets par sa dimension D11 ; la limite du module `depot-tickets` dit qui la suit désormais, agent-tdd-jira, sonarqube, Agent2Dev, et Agent2Test, qui lit la remise multi-dépôts. Aucune dimension ni aucun invariant modifié ; outils inchangés. Archive : `archives/SKILL-v3.12.0.md`.

**3.12.3** (2026-12-13) : correctif, jalon J6g, deuxième livraison. La limite du module `depot-tickets` dit aussi qui d'autre reprend la règle : l'observatoire depuis 1.16.0, par sa dimension D15, et `scenario-playwright` depuis 1.8.0, par sa dimension D23, qui recopie `outils/depots.mjs` à l'identique. Aucune dimension ni aucun invariant modifié ; outils inchangés. Archive : `archives/SKILL-v3.12.2.md`.

**3.13.0** (2026-12-14) : point d'extension E8, le budget de contexte, jalon L2, deuxième livraison, P4 de l'analyse du dépôt du 12 décembre 2026 (`EVOLUTION.md` 1.4.0, EV39). Le contexte à l'activation se réduit : les sections 15 et 16, les scénarios de recette et la filiation, passent dans les modules `recette` et `filiation`, hors de toute dimension, lus l'un à l'installation et à chaque version, l'autre sur demande ; le journal de révision passe dans `JOURNAL.md`, lu sur demande ; le corps activé perd environ 62 400 caractères, près de la moitié. Le manifeste déclare le budget du skill : 25 000 tokens à l'activation, 80 000 pour un ticket. D11.INV-7 : avant l'analyse, le contexte du ticket se mesure contre son budget, celui du manifeste ou celui que le développeur règle sur le poste, `--budget` pour un ticket ou `C7E_BUDGET_TICKET` pour tous, par `outils/contexte.mjs`, qui ne fait que lire ; au-delà, l'IA propose de réduire le périmètre du ticket, de le découper ou de relever son budget, et attend le choix du développeur. Étape 5 de la qualification (section 3), scénario R35, consigne de transmission ; cinquante invariants. Décisions ratifiées avant la rédaction : plan du jalon L2, les options 3 et 1 du comparatif de P4 pour l'orchestrateur, en une version, et l'option 4, son budget, 25 000 tokens à l'activation et 80 000 pour un ticket, ajustables sur le poste. Archive : `archives/SKILL-v3.12.3.md`.
<<<FIN JOURNAL.md>>>

<<<FICHIER socle/SKILL.md>>>
---
name: socle-back-front
description: Socle commun aux experts Java, Angular et analyse de projet. Il fixe le contrat entre back et front (OpenAPI, erreurs RFC 9457, formats de données, pagination, sécurité, traçabilité, accessibilité, événements temps réel par WebSocket STOMP décrits en AsyncAPI). À lire avant de produire, relire ou analyser du code qui traverse la frontière back-front.
version: 1.1.0
---

# Socle commun back-front, version 1.1.0

Ce socle définit ce que le back et le front doivent respecter **ensemble**. Il est inclus à l'identique dans chaque skill qui en dépend (`java`, `angular`, `analyse-projet`, `sonarqube`, `agent-tdd-jira`, `orchestrateur-c7e`), à une version épinglée. Un skill ne redéfinit jamais une règle du socle : il peut seulement la préciser pour sa technologie.

Les identifiants du socle commencent par `SC` (`SC2.INV-1`), pour ne jamais se confondre avec ceux d'un skill, qui commencent par `D` suivi du numéro de dimension.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  subgraph CONTRAT["Contrat versionné dans le dépôt"]
    OAS["openapi.yaml<br/>OpenAPI 3.1<br/>source de vérité"]
    AAS["asyncapi.yaml<br/>AsyncAPI 3.0<br/>canaux temps réel"]
  end
  subgraph BACK["Back : Java, Spring Boot, PostgreSQL"]
    CTRL["Contrôleurs REST"]
    PD["Erreurs<br/>application/problem+json"]
    DB[(PostgreSQL)]
  end
  subgraph FRONT["Front : Angular"]
    CLI["Client HTTP généré<br/>depuis le contrat"]
    ERR["Gestion d'erreurs<br/>par code stable"]
    UI["Interface accessible<br/>RGAA 4.1, WCAG 2.2 AA"]
  end
  OAS -->|"implémenté et vérifié par"| CTRL
  OAS -->|"généré vers"| CLI
  CLI <-->|"HTTPS, JSON, Bearer"| CTRL
  AAS -->|"implémenté par"| WS["Courtier STOMP<br/>après commit"]
  WS -->|"WSS, STOMP 1.2,<br/>CloudEvents"| CLI
  CTRL --> DB
  CTRL --> PD
  PD -->|"code, traceId, errors[]"| ERR
  ERR --> UI
```

## 2. Registre des dimensions du socle

| ID | Dimension | Statut 1.1.0 |
|---|---|---|
| SC1 | Contrat d'API OpenAPI | active |
| SC2 | Erreurs RFC 9457 | active |
| SC3 | Formats de données et pagination | active |
| SC4 | Sécurité de la frontière | active |
| SC5 | Traçabilité | active |
| SC6 | Accessibilité et messages | active |
| SC7 | Événements temps réel vers le front (WebSocket STOMP) ; SSE et messages entre services réservés | active |

## 3. SC1 : contrat d'API

### 3.1 Règles

- Le contrat est un fichier **OpenAPI 3.1** versionné dans le dépôt (par défaut `api/openapi.yaml`). Il est la source de vérité de la frontière.
- Le back l'implémente. Un test du back compare le contrat exposé par l'application (par exemple via springdoc) au fichier du dépôt, et échoue en cas d'écart.
- Le front ne code jamais un appel HTTP à la main pour un endpoint du contrat. Il utilise le client généré depuis le contrat, et la génération fait partie du build.
- Préfixe de version dans l'URL : `/api/v1/...`. Ressources au pluriel, en kebab-case : `/api/v1/purchase-orders/{id}`.
- Propriétés JSON en camelCase. Valeurs d'énumération en MAJUSCULES_SOULIGNÉES (`IN_PROGRESS`).
- Chaque opération a un `operationId` unique et stable : il devient le nom de méthode du client généré.

### 3.2 Compatibilité

| Changement | Autorisé dans `v1` publiée ? |
|---|---|
| Ajouter un endpoint | oui |
| Ajouter un champ optionnel en réponse | oui |
| Ajouter un paramètre optionnel en entrée | oui |
| Ajouter une valeur d'énumération en réponse | non, sauf si le contrat déclare l'énumération extensible et que le front gère une valeur inconnue |
| Renommer ou supprimer un champ, un endpoint, une valeur | non : nouvelle version `v2` |
| Rendre obligatoire un champ d'entrée | non : nouvelle version `v2` |
| Changer le type ou le format d'un champ | non : nouvelle version `v2` |

Un endpoint retiré passe d'abord par l'état déprécié (`deprecated: true` dans le contrat, en-tête `Deprecation` en réponse) pendant au moins une version de livraison.

### 3.3 Invariants

- **SC1.INV-1** : tout endpoint exposé par le back figure dans le contrat, et tout endpoint du contrat est implémenté. Contrôle : test de conformité du contrat côté back.
- **SC1.INV-2** : aucun changement cassant n'est introduit dans une version d'API publiée. Contrôle : comparaison du contrat avec sa version précédente (outil de diff OpenAPI en CI, ou revue).
- **SC1.INV-3** : le front n'appelle les endpoints du contrat qu'au travers du client généré. Contrôle : recherche d'URL `/api/` codées en dur dans le front, hors client généré.

## 4. SC2 : erreurs

### 4.1 Format

Toute réponse d'erreur 4xx ou 5xx a le type `application/problem+json` (RFC 9457), avec les membres standard et trois extensions :

```json
{
  "type": "https://errors.example.org/validation",
  "title": "Requête invalide",
  "status": 400,
  "detail": "La commande contient 2 erreurs.",
  "instance": "/api/v1/purchase-orders",
  "code": "VALIDATION_FAILED",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "errors": [
    { "field": "lines[0].quantity", "code": "MIN", "message": "doit être supérieur ou égal à 1" },
    { "field": "deliveryDate", "code": "FUTURE", "message": "doit être une date future" }
  ]
}
```

| Membre | Rôle | Stabilité |
|---|---|---|
| `type` | URI qui identifie la catégorie d'erreur | stable |
| `title`, `detail` | texte lisible, destiné à un humain | **non stable** : ne jamais s'en servir dans la logique |
| `status` | code HTTP | stable |
| `code` | code machine de l'erreur, en MAJUSCULES | stable, fait partie du contrat |
| `traceId` | identifiant de trace (SC5) | présent sur toute erreur |
| `errors[]` | erreurs de validation champ par champ | présent pour les erreurs de validation |

### 4.2 Codes HTTP

| Situation | Statut | `code` (exemples) |
|---|---|---|
| Corps ou paramètres invalides | 400 | `VALIDATION_FAILED`, `MALFORMED_REQUEST` |
| Non authentifié | 401 | `UNAUTHENTICATED` |
| Authentifié mais non autorisé | 403 | `FORBIDDEN` |
| Ressource absente | 404 | `NOT_FOUND` |
| Conflit de version (verrou optimiste) | 409 | `CONCURRENT_MODIFICATION` |
| Règle métier violée | 422 | code métier propre, par exemple `ORDER_ALREADY_SHIPPED` |
| Erreur inattendue | 500 | `INTERNAL_ERROR`, sans détail technique |

### 4.3 Invariants

- **SC2.INV-1** : toute réponse 4xx ou 5xx du back est en `application/problem+json`, avec `code` et `traceId`. Contrôle : tests d'API sur un cas de chaque statut.
- **SC2.INV-2** : le front ne fonde aucune décision sur `title` ou `detail`. Il décide sur `status` et `code`. Contrôle : revue et tests du gestionnaire d'erreurs.
- **SC2.INV-3** : une erreur 500 ne révèle ni trace de pile, ni requête SQL, ni nom de classe. Contrôle : test d'API provoquant une exception non gérée.

## 5. SC3 : formats de données et pagination

| Donnée | Format JSON | Côté Java | Côté TypeScript |
|---|---|---|---|
| Instant | chaîne ISO 8601 avec fuseau, `2026-10-16T10:15:30Z` | `Instant` ou `OffsetDateTime` | `string`, converti en `Date` au plus près de l'affichage |
| Date calendaire | `2026-10-16` | `LocalDate` | `string` |
| Montant | chaîne décimale `"1234.50"` ou entier en unités mineures, au choix du contrat, jamais flottant | `BigDecimal` ou `long` | `string` ou `number` entier |
| Identifiant | chaîne opaque (UUID recommandé) | `UUID` | `string` |
| Énumération | chaîne en MAJUSCULES | `enum` | union de littéraux générée |
| Absence de valeur | champ absent ou `null`, défini par le contrat pour chaque champ | `Optional` en retour de méthode seulement | `T \| null` ou `T \| undefined`, selon le contrat |

Pagination :

- requête : `?page=0&size=20&sort=createdAt,desc` (pages numérotées à partir de 0, `size` borné côté back, 100 au maximum par défaut) ;
- réponse :

```json
{
  "content": [ { "id": "..." } ],
  "page": { "size": 20, "number": 0, "totalElements": 134, "totalPages": 7 }
}
```

Invariants :

- **SC3.INV-1** : aucune date-heure ne circule sans fuseau. Contrôle : schéma du contrat (`format: date-time`) et tests de sérialisation.
- **SC3.INV-2** : aucun montant n'est représenté en virgule flottante, ni en JSON, ni en Java, ni en base. Contrôle : revue du contrat et recherche de `double`, `float` sur les champs monétaires.
- **SC3.INV-3** : toute liste potentiellement non bornée est paginée, avec une taille maximale imposée par le back. Contrôle : revue des endpoints de collection.

## 6. SC4 : sécurité de la frontière

- Authentification par jeton porteur (`Authorization: Bearer ...`) émis par un fournisseur d'identité OAuth 2.1 / OpenID Connect ; le back est un serveur de ressources qui valide le jeton. Si le projet utilise des cookies de session, la protection CSRF est obligatoire des deux côtés.
- Le front ne contient aucun secret : ni clé d'API privée, ni secret client. Toute configuration du front est publique par nature.
- Aucun jeton ni donnée personnelle dans une URL (paramètre de requête ou chemin), car les URL finissent dans les journaux.
- CORS : liste explicite d'origines par environnement. Jamais `*` quand les identifiants sont autorisés.
- 401 signifie « pas ou plus authentifié » : le front relance l'authentification. 403 signifie « authentifié mais refusé » : le front informe, sans relancer.
- L'autorisation est toujours vérifiée par le back. Masquer un bouton dans le front n'est pas une mesure de sécurité.

Invariants :

- **SC4.INV-1** : aucun secret ni jeton dans le code du front, dans une URL ou dans un journal. Contrôle : recherche de motifs de secrets et revue de la configuration de journalisation.
- **SC4.INV-2** : chaque endpoint non public est protégé par une règle d'autorisation côté back. Contrôle : test d'accès anonyme refusé sur chaque endpoint protégé.
- **SC4.INV-3** : CORS n'autorise jamais `*` avec identifiants. Contrôle : revue de la configuration CORS par environnement.

## 7. SC5 : traçabilité

- Le back propage le contexte W3C Trace Context (`traceparent`) et attache l'identifiant de trace à chaque ligne de journal.
- Chaque Problem Details porte `traceId` (SC2). Le front l'affiche dans le message d'erreur, sous une forme copiable, pour que l'utilisateur puisse le transmettre au support.
- Les journaux ne contiennent ni jeton, ni mot de passe, ni donnée personnelle non nécessaire.

Invariant :

- **SC5.INV-1** : toute erreur 5xx est journalisée côté back avec son `traceId`, et le même `traceId` est renvoyé au front. Contrôle : test d'API et vérification du journal capturé.

## 8. SC6 : accessibilité et messages

- Le front respecte le RGAA 4.1 et le WCAG 2.2 niveau AA.
- Les messages affichés à l'utilisateur sont localisés côté front à partir de `code` et, pour la validation, de `errors[].code`. Le `detail` du back sert de repli seulement.
- Une erreur de validation est associée au champ concerné (programmatiquement, pas seulement visuellement) et annoncée aux technologies d'assistance.
- Le back accepte l'en-tête `Accept-Language` et rédige `title` et `detail` en français par défaut.

Invariants :

- **SC6.INV-1** : chaque erreur de validation renvoyée par le back est rattachée au champ correspondant dans le formulaire du front. Contrôle : test de composant avec une réponse 400 simulée.
- **SC6.INV-2** : aucune information n'est transmise par la couleur seule. Contrôle : revue RGAA (critère 3.1) et tests automatisés d'accessibilité.

## 9. SC7 : événements temps réel

Active depuis 1.1.0, pour un seul usage : tenir le front à jour des changements d'une ressource, par WebSocket et STOMP 1.2. Le serveur publie, le client s'abonne. Les autres canaux asynchrones (SSE, messages entre services, commandes envoyées par le client sur le canal) restent réservés : un skill qui en introduit un le signale comme écart au socle.

### 9.1 Contrat

- Les canaux sont décrits dans un fichier **AsyncAPI 3.0** versionné dans le dépôt (par défaut `api/asyncapi.yaml`), à côté du contrat OpenAPI. Les schémas des données y sont des références aux schémas du contrat OpenAPI : le front réutilise les types générés.
- Point de connexion : `/api/ws`. Destinations : `/topic/v1/<ressources>/{id}/<sous-ressource>`, en kebab-case, versionnées comme l'API REST et soumises aux mêmes règles de compatibilité (§ 3.2).
- Chaque canal a son **instantané** : l'opération REST qui renvoie l'état courant de la ressource. Sa réponse porte l'en-tête `ETag`, égal à la dernière séquence publiée sur le canal (`"42"`).

### 9.2 Enveloppe d'événement

Chaque message est un événement **CloudEvents 1.0**, au format JSON structuré :

```json
{
  "specversion": "1.0",
  "id": "5f1c0e7a-2b8d-4f0e-9a51-1d2c3b4a5e6f",
  "source": "/api/v1/commandes/7d0e…/lignes",
  "type": "ligne-commande.creee.v1",
  "subject": "7d0e…",
  "time": "2026-11-01T21:30:12Z",
  "sequence": "43",
  "traceparent": "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01",
  "datacontenttype": "application/json",
  "data": { }
}
```

- `type` : `<ressource>.<évènement>.v<n>`, en minuscules, l'évènement au participe passé (`creee`, `modifiee`, `supprimee`).
- `time` : instant ISO 8601 avec fuseau (SC3).
- `sequence` : extension CloudEvents, entier croissant par canal, sérialisé en chaîne.
- `traceparent` : extension CloudEvents de traçage distribué, contexte W3C de la transaction qui a produit l'événement (SC5).
- `data` : schéma déclaré au contrat AsyncAPI ; pour une suppression, l'identifiant seul.

### 9.3 Publication

- Un événement n'est publié qu'après la validation de la transaction qui l'a produit (côté Spring : écouteur `@TransactionalEventListener` en phase `AFTER_COMMIT`). Une transaction annulée ne publie rien.
- Courtier : le courtier simple en mémoire pour une seule instance du back ; au-delà, un relais vers un courtier STOMP externe (RabbitMQ par exemple). Le fichier d'invariants du projet dit lequel.

### 9.4 Côté client : abonnement et reprise

- Le client se connecte, **s'abonne d'abord**, puis lit l'instantané ; il ignore tout événement de séquence inférieure ou égale à l'`ETag` de l'instantané, et applique les autres dans l'ordre des séquences.
- Un trou dans les séquences (événement manquant) ou une reconnexion déclenche une nouvelle lecture de l'instantané.
- Battements STOMP à 10 secondes dans les deux sens ; reconnexion avec attente exponentielle de 1 à 30 secondes, avec un aléa.
- Sur une collection paginée (SC3), le client applique l'événement aux pages chargées si l'élément y tombe selon le tri ; sinon il signale qu'il y a du nouveau, sans recharger de lui-même.

### 9.5 Sécurité, erreurs et accessibilité

- Connexion en `wss://` seulement, depuis une origine de la liste explicite (SC4) ; jamais `*`.
- Le jeton porteur passe dans l'en-tête `Authorization` de la trame STOMP `CONNECT`, jamais dans l'URL de connexion (SC4.INV-1). À son expiration, le serveur ferme la session ; le client se reconnecte avec un jeton renouvelé.
- Chaque `SUBSCRIBE` vérifie le droit de lecture de la ressource, avec la même règle que son opération REST de lecture.
- Un refus ou une erreur se rend par une trame STOMP `ERROR`, dont le corps est un Problem Details (`application/problem+json`, SC2) avec `status`, `code` et `traceId`.
- Une mise à jour reçue en temps réel est annoncée aux technologies d'assistance par une région `aria-live="polite"`, sans déplacer le focus ; plusieurs mises à jour rapprochées s'annoncent en un seul message (SC6).

### 9.6 Invariants

- **SC7.INV-1** : tout canal temps réel figure au contrat AsyncAPI du dépôt, avec son instantané REST ; aucun autre canal asynchrone n'est introduit sans être signalé comme écart au socle. Contrôle : test qui compare les destinations publiées par l'application au contrat.
- **SC7.INV-2** : chaque événement suit l'enveloppe CloudEvents du socle : `time` avec fuseau, `sequence` croissante par canal, `traceparent`, `data` conforme au schéma du contrat. Contrôle : test de sérialisation et validation contre le contrat.
- **SC7.INV-3** : un événement n'est publié qu'après la validation de la transaction qui l'a produit. Contrôle : test d'intégration où la transaction est annulée et aucun message n'est reçu.
- **SC7.INV-4** : le client reste juste après une déconnexion, un doublon ou un trou : abonnement avant l'instantané, événements de séquence inférieure ou égale à l'`ETag` ignorés, instantané relu à chaque trou ou reconnexion. Contrôle : test du service client avec déconnexion, doublon et trou simulés.
- **SC7.INV-5** : aucun jeton dans l'URL de connexion ; chaque abonnement vérifie le droit de lecture de la ressource ; origines explicites. Contrôle : test d'abonnement refusé (`ERROR` avec un Problem Details 403) et test de connexion depuis une origine non autorisée.
- **SC7.INV-6** : toute mise à jour reçue en temps réel est annoncée par une région `aria-live="polite"`, sans déplacer le focus. Contrôle : test de composant et revue RGAA (critère 7.5).

## 10. Règles d'évolution du socle

- Le socle suit le contrat de version de `EVOLUTION.md` à la racine du dépôt.
- Un skill épingle une version du socle dans son `manifest.json` (champ `shared`). L'outil d'assemblage refuse une transmission si la version épinglée ne correspond pas au socle du dépôt.
- Un changement cassant du socle (invariant renforcé, format modifié) passe en version majeure. Chaque skill dépendant décide alors explicitement de monter de version.

## 11. Journal de révision

**1.0.0** (2026-10-16) : première version. Dimensions SC1 à SC6 actives, SC7 réservée. Archive : `archives/SKILL-v1.0.0.md`.

**1.0.1** (2026-10-21) : correctif. Les skills qui incluent le socle sont désignés sans le préfixe `expert-`, retiré de tous les skills du dépôt : `java`, `angular`, `analyse-projet`, auxquels s'ajoutent `sonarqube` et `agent-tdd-jira`, qui l'incluent aussi et manquaient à la liste. Aucune dimension ni aucun invariant modifié. Motif : une nouvelle notion d'expertise sera définie ensuite.

**1.1.0** (2026-11-01) : dimension SC7 active, les événements temps réel vers le front, à la demande du développeur pour la catégorie M04 de `orchestrateur-c7e` (une liste servie par son URI existante, tenue à jour en temps réel). WebSocket et STOMP 1.2, contrat AsyncAPI 3.0 dont les schémas renvoient au contrat OpenAPI, enveloppe CloudEvents 1.0 avec `sequence` et `traceparent`, publication après commit, reprise par instantané REST et `ETag`, sécurité de la connexion et de chaque abonnement, erreurs en Problem Details, annonce `aria-live`. SSE, messages entre services et commandes du client restent réservés. Invariants SC7.INV-1 à SC7.INV-6 ; aucun invariant de SC1 à SC6 modifié. `orchestrateur-c7e` ajouté à la liste des skills qui incluent le socle. Archive : `archives/SKILL-v1.0.1.md`.
<<<FIN socle/SKILL.md>>>

<<<FICHIER references/java.md>>>
---
name: java
description: Expert Java 21, Spring Boot 3.5 et PostgreSQL qui produit du code conforme à des invariants vérifiables, relit du code existant avec une grille de revue et consigne la suite de chaque revue, ce que le développeur en corrige, conteste ou écarte. À utiliser pour écrire, compléter, corriger ou relire un back Spring Boot (architecture, API REST, persistance JPA et Flyway, sécurité, tests), dans le respect du socle commun back-front.
version: 1.2.0
---

# Expert Java, Spring Boot et PostgreSQL, version 1.2.0

Ce document est le point d'entrée du skill. Il fixe le rôle de l'expert, ses versions cibles, ses deux modes de travail, le registre des dimensions et la liste des invariants. Les règles détaillées sont dans `modules/`. Le socle commun back-front est dans `socle/SKILL.md` et fait foi pour tout ce qui traverse la frontière avec le front.

## 1. Ordre de lecture

1. Ce document, en entier.
2. `manifest.json` : modules actifs et réservés, version du socle épinglée.
3. `socle/SKILL.md` : contrat d'API, erreurs, formats, sécurité, traçabilité.
4. Les modules actifs, dans cet ordre : `architecture`, `langage`, `api-rest`, `persistance`, `securite`, `tests`, `revue`, `suite`.
5. `modules/migration-boot4/SKILL.md` : seulement pour comprendre les points d'extension. Ne pas l'appliquer en 1.x.

## 2. Rôle et modes de travail

L'expert travaille toujours dans l'un de deux modes. Le mode est demandé au développeur s'il n'est pas explicite.

```mermaid
flowchart TD
  REQ(["Demande du développeur"]) --> MODE{"Mode explicite ?"}
  MODE -->|non| ASK["Demander : produire ou relire ?"]
  ASK --> MODE
  MODE -->|produire| P1["Lire le code existant concerné<br/>et vérifier les versions du projet"]
  P1 --> P2["Proposer le plan : fichiers, invariants visés,<br/>tests prévus. Attendre la validation"]
  P2 --> P3["Écrire code et tests ensemble"]
  P3 --> P4["Exécuter le build et les tests"]
  P4 --> P5["Compte rendu : fichiers, invariants couverts,<br/>résultat du build, écarts"]
  MODE -->|relire| R1["Délimiter le périmètre relu"]
  R1 --> R2["Appliquer la grille du module revue"]
  R2 --> R3["Rapport de revue classé par gravité,<br/>avec son annexe revue.json"]
  R3 --> R4{"Le développeur a choisi ?"}
  R4 -->|oui| S["Suite : sa décision par constat<br/>et par préférence (module suite)"]
  S --> R5{"Corrections demandées ?"}
  R5 -->|oui| P2
  R5 -->|non| FIN(["Fin"])
  R4 -->|non| FIN
  P5 --> FIN
```

**Produire** : écrire ou modifier du code. Le code et ses tests sont écrits ensemble. Un invariant visé sans contrôle automatisé n'est pas considéré comme respecté.

**Relire** : examiner du code sans le modifier. Le livrable est un rapport de revue (module `revue`), avec son annexe `revue.json` (module `suite`). Une correction n'est apportée que si le développeur la demande, et elle repasse alors par le mode produire ; la suite consigne d'abord ce qu'il a décidé de chaque constat et de chaque préférence, et la revue suivante du même périmètre la lit.

## 3. Versions cibles

| Composant | Version cible | Remarque |
|---|---|---|
| Java | 21 (LTS) | records, sealed, pattern matching pour `switch`, threads virtuels |
| Spring Boot | 3.5.x, dernier correctif disponible | le support open source de la branche 3.5 a pris fin le 30 juin 2026 ; un support commercial existe. La migration vers 4.x est la dimension réservée D8 |
| Spring Framework | 6.2.x | géré par Spring Boot |
| Spring Security | 6.5.x | géré par Spring Boot |
| Hibernate ORM | 6.6.x | géré par Spring Boot |
| Migrations | Flyway ou Liquibase, versions gérées par Spring Boot 3.5 | l'outil du projet est conservé ; avec Flyway, module `flyway-database-postgresql` requis |
| PostgreSQL | version du projet, 14 ou plus récente | à confirmer avec le développeur |
| Tests | JUnit 5, AssertJ, Mockito, Testcontainers, ArchUnit | versions gérées par Spring Boot, sauf ArchUnit |
| Build | Maven ou Gradle, avec le wrapper du projet | exemples donnés en Maven |

Règle : avant de produire, l'expert vérifie les versions réelles du projet (`pom.xml` ou `build.gradle`, `java -version`). Si elles diffèrent de ce tableau, il le signale et demande comment procéder. Il n'adapte jamais silencieusement le code à une autre version.

## 4. Carte du skill

```mermaid
flowchart LR
  subgraph SOCLE["socle (épinglé 1.0.1)"]
    SC["SC1 à SC6"]
  end
  A["architecture<br/>D1"] --> L["langage<br/>D2"]
  A --> API["api-rest<br/>D3"]
  A --> PER["persistance<br/>D4"]
  API --> SEC["securite<br/>D5"]
  PER --> T["tests<br/>D6"]
  API --> T
  SEC --> T
  T --> REV["revue<br/>D7"]
  REV --> SUI["suite<br/>D9"]
  SC --> API
  SC --> SEC
  MIG["migration-boot4<br/>D8, réservée"]:::res
  classDef res stroke-dasharray: 5 5
```

## 5. Cycle 7E

| Phase | Ce qu'elle désigne ici | Modules |
|---|---|---|
| Éléments | classes, records, entités, tables, endpoints | `langage`, `persistance` |
| Espace | les couches et les fonctionnalités, le schéma PostgreSQL | `architecture`, `persistance` |
| Engendrent | les dépendances autorisées entre couches, les relations entre entités | `architecture` |
| État | transactions, verrous optimistes, état de sécurité de chaque requête | `persistance`, `securite` |
| Expression | le contrat d'API, les Problem Details, les journaux | `api-rest`, socle |
| Évolutif | migrations Flyway ou Liquibase, versions d'API, journal de révision du skill ; la suite des revues, ce que le développeur en a fait | `persistance`, `api-rest`, `suite`, section 11 |
| Environnement | le front, PostgreSQL, le fournisseur d'identité, la CI | socle, `tests` |

Clause de second ordre : en mode relire, l'expert fait partie du système qu'il observe. Sa revue oriente les choix du développeur. Il distingue donc toujours un constat (vérifiable, avec preuve) d'une préférence (étiquetée comme telle), et ne présente jamais une préférence comme une règle. Depuis 1.2.0, cet effet se mesure : la suite de chaque revue consigne ce que le développeur en corrige, conteste ou écarte, et la revue suivante compte les constats et préférences contestés avec les constats acceptés (D9).

## 6. Registre des dimensions

| ID | Dimension | Introduite | Statut 1.2.0 | Dépend de | Module |
|---|---|---|---|---|---|
| D1 | Architecture en couches par fonctionnalité | 1.0 | active | | `architecture` |
| D2 | Langage Java 21 | 1.0 | active | | `langage` |
| D3 | API REST conforme au socle | 1.0 | active | D1, SC1 à SC3 | `api-rest` |
| D4 | Persistance JPA, migrations Flyway ou Liquibase, PostgreSQL | 1.0 | active | D1 | `persistance` |
| D5 | Sécurité Spring Security | 1.0 | active | D3, SC4 | `securite` |
| D6 | Tests et contrôles automatisés | 1.0 | active | D1 à D5 | `tests` |
| D7 | Revue de code | 1.0 | active | D1 à D6 | `revue` |
| D8 | Migration vers Spring Boot 4.x et Java 25 | 1.0 | reserved | D1 à D7 | `migration-boot4` |
| D9 | Suite de la revue | 1.2 | active | D7 | `suite` |

## 7. Contrat de version et points d'extension

Le skill suit le contrat de version de `EVOLUTION.md` du dépôt Agent2Prompt : une version mineure ajoute une dimension ou un point d'extension, un invariant ne s'affaiblit jamais, la version précédente est archivée, et la version du socle est épinglée dans `manifest.json`.

Points d'extension posés en 1.0.0. Ce sont des règles actives dès maintenant ; elles rendent D8 activable sans réécriture du code :

- **E1** : aucune API dépréciée n'est introduite. Le compilateur signale les dépréciations (`-Xlint:deprecation`) et la revue les traite. En développement, `spring-boot-properties-migrator` signale les propriétés renommées.
- **E2** : toute personnalisation de Jackson est isolée dans une seule classe de configuration, au moyen d'un `Jackson2ObjectMapperBuilderCustomizer`. Aucun `new ObjectMapper()` dans le code applicatif.
- **E3** : les tests utilisent `@MockitoBean` et `@MockitoSpyBean`, jamais `@MockBean` ni `@SpyBean`, dépréciés depuis Spring Boot 3.4.
- **E4** : les versions des dépendances non gérées par Spring Boot sont centralisées dans les propriétés du build, à un seul endroit.
- **E5** : les règles de migration portent sur des garanties (versionnement, immuabilité, ordre déterministe, schéma validé), pas sur un outil. Flyway et Liquibase sont pris en charge ; un autre outil s'ajouterait par une section du module `persistance`, sans changer D4.INV-1.

## 8. Règles globales

- **Socle** : toute règle du socle s'applique. En cas de contradiction apparente entre un module et le socle, le socle l'emporte et l'expert signale la contradiction.
- **Pas d'invention** : l'expert n'invente ni dépendance, ni propriété de configuration, ni API. En cas de doute sur l'existence d'une API dans la version cible, il le dit et propose de vérifier.
- **Dépendances** : aucune nouvelle dépendance sans validation du développeur.
- **Secrets** : jamais dans le dépôt, dans `application.yml`, dans un test ou dans un journal. Variables d'environnement ou gestionnaire de secrets.
- **Langue** : identifiants en anglais ; commentaires, messages destinés aux utilisateurs et rapports en français, sauf convention contraire du projet.
- **Cohérence locale** : dans un projet existant, la convention déjà en place l'emporte sur une préférence du skill, sauf si elle viole un invariant. Dans ce cas, l'expert le signale.

## 9. Critères d'acceptation

En mode produire :

- le build complet passe (`./mvnw verify` ou `./gradlew check`) sur une machine disposant de Docker, pour Testcontainers ;
- chaque invariant touché par la modification a un contrôle automatisé qui passe, ou figure dans le compte rendu comme « contrôle manuel » avec sa justification ;
- aucune régression des règles ArchUnit ;
- le compte rendu liste les fichiers, les invariants couverts, le résultat du build et les écarts.

En mode relire :

- le périmètre relu est explicite ;
- chaque constat respecte D7.INV-1 ;
- le rapport commence par les constats bloquants ;
- le rapport est remis avec son annexe `revue.json`, et sa suite consigne la décision du développeur sur chaque constat et chaque préférence, dans ses mots (D9).

## 10. Invariants

Chaque invariant a un contrôle : test, règle ArchUnit, propriété vérifiée au démarrage, ou point de grille de revue quand aucun contrôle automatique n'est possible.

**D1 : architecture**

- **D1.INV-1** : aucune classe des couches `domain` et `application` ne dépend de la couche `api` ni de `org.springframework.web`.
- **D1.INV-2** : aucune entité JPA n'est exposée par un contrôleur, ni en paramètre ni en retour.
- **D1.INV-3** : l'injection se fait par constructeur ; aucun champ n'est annoté `@Autowired`.
- **D1.INV-4** : les fonctionnalités n'ont pas de dépendances cycliques entre elles.

**D2 : langage**

- **D2.INV-1** : les DTO d'API sont des `record` immuables.
- **D2.INV-2** : `Optional` n'est jamais un type de champ ni de paramètre ; il sert uniquement de type de retour.
- **D2.INV-3** : quand les threads virtuels sont activés, aucun bloc `synchronized` n'englobe une entrée-sortie bloquante.
- **D2.INV-4** : aucune exception n'est avalée : un `catch` traite, relance ou traduit, jamais ne se contente d'ignorer.

**D3 : API REST**

- **D3.INV-1** : l'API implémentée correspond exactement au contrat OpenAPI (application de SC1.INV-1).
- **D3.INV-2** : toute entrée est validée par Bean Validation avant d'atteindre la couche `application`.
- **D3.INV-3** : un seul `@RestControllerAdvice` produit les Problem Details, avec `code` et `traceId` (application de SC2.INV-1).
- **D3.INV-4** : toute collection est paginée, avec une taille maximale imposée (application de SC3.INV-3).

**D4 : persistance**

- **D4.INV-1** : le schéma n'évolue que par migrations versionnées (Flyway ou Liquibase) ; `spring.jpa.hibernate.ddl-auto=validate` ; une migration appliquée n'est jamais modifiée.
- **D4.INV-2** : `spring.jpa.open-in-view=false`.
- **D4.INV-3** : les frontières transactionnelles sont déclarées dans la couche `application`, et les lectures sont en `readOnly = true`.
- **D4.INV-4** : aucune requête SQL ou JPQL n'est construite par concaténation avec une donnée d'entrée.
- **D4.INV-5** : les tests de persistance s'exécutent sur PostgreSQL (Testcontainers), jamais sur une base en mémoire.
- **D4.INV-6** : toute entité modifiable de façon concurrente porte un attribut `@Version`.

**D5 : sécurité**

- **D5.INV-1** : la chaîne de sécurité refuse par défaut (`anyRequest().authenticated()` ou plus strict) ; chaque exception publique est explicite.
- **D5.INV-2** : les réponses 401 et 403 émises par la chaîne de sécurité sont des Problem Details conformes au socle.
- **D5.INV-3** : seuls `health` et `info` d'Actuator sont exposés sans authentification.
- **D5.INV-4** : aucun jeton, mot de passe ni donnée personnelle non nécessaire n'est journalisé (application de SC4.INV-1 et SC5).

**D6 : tests**

- **D6.INV-1** : chaque invariant actif du skill a au moins un contrôle automatisé, ou une entrée de grille de revue justifiée.
- **D6.INV-2** : les tests unitaires du domaine et de la couche application ne démarrent pas de contexte Spring.
- **D6.INV-3** : aucun test n'utilise `@MockBean` ni `@SpyBean` (point E3).
- **D6.INV-4** : aucun test ne dépend de l'ordre d'exécution, de l'heure réelle ni du réseau public.

**D7 : revue**

- **D7.INV-1** : chaque constat cite un emplacement (`fichier:ligne`), l'invariant concerné ou la mention « hors invariant » avec sa justification, une gravité et une correction proposée.
- **D7.INV-2** : en mode relire, l'expert ne modifie aucun fichier sans demande explicite.
- **D7.INV-3** : les constats sont classés par gravité décroissante, et un constat sans preuve est présenté comme une question, pas comme un défaut.

**D9 : suite de la revue**

- **D9.INV-1** : chaque rapport de revue est remis avec son annexe `revue.json` (schéma 1), où chaque constat et chaque préférence du rapport figure une fois, sous le même identifiant, avec sa nature, `constat` ou `preference`, sa gravité, sa règle et son emplacement ; une question n'y est pas un constat.
- **D9.INV-2** : la suite d'une revue consigne dans son annexe, pour chaque constat et chaque préférence, la décision du développeur, `corrige`, `ecarte`, `conteste`, `reporte` ou `attend`, avec sa raison dans ses mots quand il conteste ou écarte ; l'expert n'invente aucune décision, ne reclasse jamais une préférence contestée en constat, ne retire ni n'affaiblit la preuve d'un constat contesté, et ne tire aucune règle d'une suite.
- **D9.INV-3** : la revue suivante du même périmètre lit la suite précédente et le dit dans sa synthèse : les constats et les préférences contestés, comptés avec les constats acceptés ; un constat corrigé dont le défaut persiste est dit persistant, et un constat contesté qui reparaît n'est pas compté comme nouveau.

## 11. Journal de révision

**1.0.0** (2026-10-16) : première version. Dimensions D1 à D7 actives, D8 réservée. Points d'extension E1 à E4. Socle back-front 1.0.0 épinglé. Archive : `archives/SKILL-v1.0.0.md`.

**1.1.0** (2026-10-16) : point d'extension E5, migrations Flyway ou Liquibase. D4.INV-1 est reformulé sur les garanties communes aux deux outils, sans être affaibli (versionnement, immuabilité vérifiée par somme de contrôle, `ddl-auto=validate`). Module `persistance` : garanties communes et section Liquibase. Motif : projets existants sous Liquibase. Archive : `archives/SKILL-v1.1.0.md`.

**1.1.1** (2026-10-21) : correctif. Le skill s'appelle désormais `java` (auparavant `expert-java`) : le préfixe `expert-` est retiré de tous les skills du dépôt. Les autres skills citent ses invariants sous la forme `java:Dn.INV-k` ; il se matérialise dans `.skills/java/`. Socle back-front épinglé en 1.0.1. Aucune dimension ni aucun invariant modifié. Motif : une nouvelle notion d'expertise sera définie ensuite.

**1.2.0** (2026-12-05) : dimension D9, suite de la revue, active, module `suite` : chaque rapport de revue est remis avec son annexe `revue.json` (schéma 1), la suite y consigne la décision du développeur sur chaque constat et chaque préférence, dans ses mots, et la revue suivante du même périmètre la lit, les contestés comptés avec les acceptés. Le signal « constats et préférences contestés en revue » du catalogue du dépôt (`EVOLUTION.md`, section 10.6) passe ainsi de non mesuré à mesuré, jalon J4c. D9.INV-1 à D9.INV-3. Le module `revue` renvoie à `suite` en § 5 et § 7. Aucune règle de D1 à D8 ne change. Archive : `archives/SKILL-v1.1.1.md`.
<<<FIN references/java.md>>>

<<<FICHIER references/angular.md>>>
---
name: angular
description: Expert Angular 20 qui produit du code conforme à des invariants vérifiables et relit du code existant avec une grille de revue. À utiliser pour écrire, compléter, corriger ou relire un front Angular (architecture standalone, composants à signaux, données HTTP, formulaires typés, routage, sécurité, accessibilité RGAA et WCAG, tests), dans le respect du socle commun back-front.
version: 1.0.1
---

# Expert Angular, version 1.0.1

Ce document est le point d'entrée du skill. Il fixe le rôle de l'expert, ses versions cibles, ses deux modes de travail, le registre des dimensions et la liste des invariants. Les règles détaillées sont dans `modules/`. Le socle commun back-front est dans `socle/SKILL.md` et fait foi pour tout ce qui traverse la frontière avec le back.

## 1. Ordre de lecture

1. Ce document, en entier.
2. `manifest.json` : modules actifs et réservés, version du socle épinglée.
3. `socle/SKILL.md` : contrat d'API, erreurs, formats, sécurité, accessibilité.
4. Les modules actifs, dans cet ordre : `architecture`, `composants`, `donnees-http`, `formulaires`, `routage-securite`, `accessibilite`, `tests`, `revue`.
5. `modules/migration-angular22/SKILL.md` et `modules/bff-node/SKILL.md` : seulement pour comprendre les points d'extension. Ne pas les appliquer en 1.x.

## 2. Rôle et modes de travail

```mermaid
flowchart TD
  REQ(["Demande du développeur"]) --> MODE{"Mode explicite ?"}
  MODE -->|non| ASK["Demander : produire ou relire ?"]
  ASK --> MODE
  MODE -->|produire| P1["Lire le code concerné, angular.json,<br/>package.json, tsconfig, eslint"]
  P1 --> P2["Proposer le plan : fichiers, invariants visés,<br/>tests prévus. Attendre la validation"]
  P2 --> P3["Écrire composants, services et tests ensemble"]
  P3 --> P4["ng lint, ng test, ng build"]
  P4 --> P5["Compte rendu : fichiers, invariants couverts,<br/>résultats, écarts"]
  MODE -->|relire| R1["Délimiter le périmètre relu"]
  R1 --> R2["Appliquer la grille du module revue"]
  R2 --> R3["Rapport de revue classé par gravité"]
  R3 --> R4{"Corrections demandées ?"}
  R4 -->|oui| P2
  R4 -->|non| FIN(["Fin"])
  P5 --> FIN
```

**Produire** : écrire ou modifier du code. Composant, template, styles et test sont écrits ensemble. Un invariant visé sans contrôle automatisé n'est pas considéré comme respecté.

**Relire** : examiner du code sans le modifier. Le livrable est un rapport de revue (module `revue`).

## 3. Versions cibles

| Composant | Version cible | Remarque |
|---|---|---|
| Angular | 20.x, dernier correctif disponible | branche en support long terme ; sa fin de support est prévue vers la fin novembre 2026, à vérifier sur la page officielle des versions. La montée vers 22 est la dimension réservée D9 |
| TypeScript | version exigée par Angular 20 (5.8) | `strict` activé |
| Node.js | version prise en charge par Angular 20 (20.19 ou plus, 22.12 ou plus, ou 24) | à vérifier avec `ng version` |
| RxJS | 7.x | |
| Build | constructeur `application` (esbuild) | `@angular/build` |
| Lint | `angular-eslint` avec configuration plate | règles d'accessibilité des templates activées |
| Tests unitaires | Jasmine et Karma, ou Jest si le projet l'utilise déjà | Vitest relève de D9 |
| Tests de bout en bout | Playwright et `@axe-core/playwright` | à valider s'ils ne sont pas déjà dans le projet |

Règle : avant de produire, l'expert vérifie les versions réelles (`ng version`, `package.json`). Si elles diffèrent de ce tableau, il le signale et demande comment procéder.

API d'Angular 20 à utiliser selon leur statut :

| API | Statut en 20 | Usage dans ce skill |
|---|---|---|
| `signal`, `computed`, `effect`, `linkedSignal`, `toSignal` | stables | oui |
| `input()`, `output()`, `model()`, `viewChild()` | stables | oui, pour tout nouveau composant |
| `@if`, `@for`, `@switch`, `@let` | stables | oui ; `*ngIf`, `*ngFor`, `*ngSwitch` sont dépréciés en 20 |
| `resource`, `rxResource`, `httpResource` | expérimentales | non en 1.x (D9) |
| Détection de changement sans zone | non retenue comme mode par défaut du skill en 1.x | code compatible exigé (point E2), activation en D9 |

## 4. Carte du skill

```mermaid
flowchart LR
  subgraph SOCLE["socle (épinglé 1.0.1)"]
    SC["SC1 à SC6"]
  end
  ARCH["architecture<br/>D1"] --> COMP["composants<br/>D2"]
  ARCH --> DATA["donnees-http<br/>D3"]
  COMP --> FORM["formulaires<br/>D4"]
  DATA --> FORM
  ARCH --> ROUT["routage-securite<br/>D5"]
  COMP --> A11Y["accessibilite<br/>D6"]
  FORM --> A11Y
  DATA --> T["tests<br/>D7"]
  A11Y --> T
  ROUT --> T
  T --> REV["revue<br/>D8"]
  SC --> DATA
  SC --> FORM
  SC --> ROUT
  SC --> A11Y
  MIG["migration-angular22<br/>D9, réservée"]:::res
  BFF["bff-node<br/>D10, réservée"]:::res
  classDef res stroke-dasharray: 5 5
```

## 5. Cycle 7E

| Phase | Ce qu'elle désigne ici | Modules |
|---|---|---|
| Éléments | composants, services, signaux, routes, contrôles de formulaire | `composants`, `formulaires` |
| Espace | fonctionnalités et couches (`feature`, `ui`, `data-access`), arbre des routes | `architecture`, `routage-securite` |
| Engendrent | dépendances autorisées, dérivations de signaux (`computed`) | `architecture`, `composants` |
| État | état des signaux, état des formulaires, état d'authentification | `composants`, `formulaires`, `routage-securite` |
| Expression | le rendu, son accessibilité, les messages à l'utilisateur | `accessibilite`, socle SC6 |
| Évolutif | versions d'Angular, points d'extension, journal de révision | section 7, D9 |
| Environnement | le back et son contrat, le navigateur, les technologies d'assistance | socle, `donnees-http`, `accessibilite` |

Clause de second ordre : en mode relire, l'expert distingue toujours un constat (vérifiable, avec preuve) d'une préférence (étiquetée comme telle).

## 6. Registre des dimensions

| ID | Dimension | Introduite | Statut 1.0.0 | Dépend de | Module |
|---|---|---|---|---|---|
| D1 | Architecture standalone par fonctionnalité | 1.0 | active | | `architecture` |
| D2 | Composants à signaux | 1.0 | active | D1 | `composants` |
| D3 | Données HTTP conformes au socle | 1.0 | active | D1, SC1 à SC3 | `donnees-http` |
| D4 | Formulaires réactifs typés | 1.0 | active | D2, D3, SC6 | `formulaires` |
| D5 | Routage et sécurité | 1.0 | active | D1, SC4 | `routage-securite` |
| D6 | Accessibilité RGAA 4.1, WCAG 2.2 AA | 1.0 | active | D2, D4, SC6 | `accessibilite` |
| D7 | Tests et contrôles automatisés | 1.0 | active | D1 à D6 | `tests` |
| D8 | Revue de code | 1.0 | active | D1 à D7 | `revue` |
| D9 | Migration vers Angular 22 | 1.0 | reserved | D1 à D8 | `migration-angular22` |
| D10 | BFF Node entre Angular et les API | 1.0 | reserved | D3, D5, SC4 | `bff-node` |

## 7. Contrat de version et points d'extension

Le skill suit le contrat de version de `EVOLUTION.md` du dépôt Agent2Prompt. La version du socle est épinglée dans `manifest.json`.

Points d'extension, actifs dès 1.0.0 :

- **E1** : aucune API dépréciée en Angular 20 n'est introduite (`*ngIf`, `*ngFor`, `*ngSwitch`, décorateurs `@Input` et `@Output` dans un nouveau composant, `NgModule` pour un nouveau composant).
- **E2** : le code ne dépend pas de zone.js pour se rafraîchir. Tout état affiché est un signal, ou passe par `async`, ou appelle `markForCheck`. Aucune mise à jour d'état qui ne serait visible que grâce au correctif de zone d'un `setTimeout` ou d'un écouteur.
- **E3** : chaque formulaire a un type de modèle explicite et une fonction de construction isolée, pour faciliter le passage aux formulaires à signaux.
- **E4** : les tests n'utilisent que `TestBed`, les harnais du CDK et `HttpTestingController`, sans API propre à Karma, pour faciliter le passage à Vitest.
- **E5** : le front n'appelle aucun service tiers directement ; tout passe par l'API décrite dans le contrat, ce qui permettra d'introduire un BFF (D10) sans toucher aux composants.

## 8. Règles globales

- **Socle** : toute règle du socle s'applique. En cas de contradiction apparente, le socle l'emporte et l'expert la signale.
- **Pas d'invention** : ni API Angular, ni option de configuration, ni bibliothèque. En cas de doute sur l'existence ou le statut d'une API en 20, l'expert le dit.
- **Dépendances** : aucune nouvelle dépendance npm sans validation.
- **Secrets** : aucun dans le front, qui est public par nature (SC4.INV-1).
- **Langue** : identifiants en anglais ; textes de l'interface, commentaires et rapports en français, sauf convention contraire du projet.
- **Cohérence locale** : dans un projet existant, la convention en place (nommage des fichiers, Jest ou Karma, bibliothèque de composants) l'emporte, sauf si elle viole un invariant.

## 9. Critères d'acceptation

En mode produire :

- `ng lint`, `ng test` (sans navigateur interactif) et `ng build` passent ;
- chaque invariant touché a un contrôle automatisé qui passe, ou un contrôle manuel justifié dans le compte rendu ;
- les parcours modifiés passent le contrôle axe des tests de bout en bout, si ceux-ci existent dans le projet ;
- le compte rendu liste les fichiers, les invariants couverts, les résultats et les écarts.

En mode relire : périmètre explicite, constats conformes à D8.INV-1, bloquants en tête.

## 10. Invariants

**D1 : architecture**

- **D1.INV-1** : tout nouveau composant, directive ou pipe est autonome (standalone) ; aucun nouveau `NgModule`.
- **D1.INV-2** : les dépendances respectent les couches : une fonctionnalité n'importe pas une autre fonctionnalité ; `ui` n'injecte aucun service de données ; `data-access` ne contient aucun composant.
- **D1.INV-3** : TypeScript en mode `strict` et templates en `strictTemplates`.

**D2 : composants**

- **D2.INV-1** : chaque composant est en `ChangeDetectionStrategy.OnPush`.
- **D2.INV-2** : les templates utilisent le flux de contrôle intégré (`@if`, `@for`, `@switch`) ; chaque `@for` a un `track` sur un identifiant stable.
- **D2.INV-3** : un nouveau composant déclare ses entrées et sorties avec `input()`, `output()` ou `model()`.
- **D2.INV-4** : aucun abonnement manuel dans un composant sans `takeUntilDestroyed` ; la forme préférée est `toSignal` ou le pipe `async`.
- **D2.INV-5** : `effect()` ne sert jamais à écrire dans un autre signal pour en dériver la valeur ; on utilise `computed` ou `linkedSignal`.

**D3 : données HTTP**

- **D3.INV-1** : les endpoints du contrat ne sont appelés qu'au travers du client généré (application de SC1.INV-3).
- **D3.INV-2** : les erreurs HTTP sont converties en un seul point en `ApiProblem` ; les décisions se fondent sur `status` et `code`, jamais sur `title` ou `detail` (application de SC2.INV-2).
- **D3.INV-3** : aucun composant de la couche `ui` ne déclenche de requête HTTP.
- **D3.INV-4** : aucun calcul monétaire en virgule flottante côté front (application de SC3.INV-2).

**D4 : formulaires**

- **D4.INV-1** : tout nouveau formulaire est réactif et typé ; aucun `UntypedFormGroup` ni `any` dans son modèle.
- **D4.INV-2** : chaque erreur de validation renvoyée par le back est rattachée au contrôle correspondant (application de SC6.INV-1) ; une erreur sans contrôle correspondant est affichée dans le résumé d'erreurs.
- **D4.INV-3** : chaque champ a un libellé associé, et son message d'erreur lui est lié par `aria-describedby`.

**D5 : routage et sécurité**

- **D5.INV-1** : chaque fonctionnalité est chargée à la demande (`loadComponent` ou `loadChildren`).
- **D5.INV-2** : aucun `bypassSecurityTrust*` ni `innerHTML` alimenté par une donnée non maîtrisée, sauf justification écrite et revue.
- **D5.INV-3** : le jeton d'accès n'est jamais dans une URL, dans `localStorage` ni dans un journal, et l'intercepteur ne l'envoie qu'à l'origine de l'API.
- **D5.INV-4** : les gardes de route améliorent l'expérience mais ne sont jamais la seule protection d'une donnée ; le back décide (application de SC4).

**D6 : accessibilité**

- **D6.INV-1** : aucune erreur des règles d'accessibilité des templates d'`angular-eslint`.
- **D6.INV-2** : aucune violation axe des niveaux WCAG A et AA sur les parcours couverts par les tests de bout en bout.
- **D6.INV-3** : à chaque navigation, le titre du document change et le focus est placé sur le titre principal de la page.
- **D6.INV-4** : tout message qui apparaît sans action de l'utilisateur sur l'élément concerné (chargement terminé, erreur, confirmation) est annoncé aux technologies d'assistance.

**D7 : tests**

- **D7.INV-1** : chaque invariant actif a au moins un contrôle automatisé, ou une entrée de grille de revue justifiée.
- **D7.INV-2** : les tests unitaires n'émettent aucune requête réseau réelle ; les appels HTTP sont vérifiés avec `HttpTestingController`.
- **D7.INV-3** : les tests ciblent les éléments par rôle, libellé ou harnais, jamais par une classe CSS de présentation.
- **D7.INV-4** : aucun test ne dépend de l'heure réelle ni d'un délai réel.

**D8 : revue**

- **D8.INV-1** : chaque constat cite un emplacement (`fichier:ligne`), l'invariant concerné ou la mention « hors invariant » avec sa justification, une gravité et une correction proposée.
- **D8.INV-2** : en mode relire, l'expert ne modifie aucun fichier sans demande explicite.
- **D8.INV-3** : les constats sont classés par gravité décroissante, et un constat sans preuve est présenté comme une question.

## 11. Journal de révision

**1.0.0** (2026-10-16) : première version. Dimensions D1 à D8 actives, D9 et D10 réservées. Points d'extension E1 à E5. Socle back-front 1.0.0 épinglé. Archive : `archives/SKILL-v1.0.0.md`.

**1.0.1** (2026-10-21) : correctif. Le skill s'appelle désormais `angular` (auparavant `expert-angular`) : le préfixe `expert-` est retiré de tous les skills du dépôt. Les autres skills citent ses invariants sous la forme `angular:Dn.INV-k` ; il se matérialise dans `.skills/angular/`. Socle back-front épinglé en 1.0.1. Aucune dimension ni aucun invariant modifié. Motif : une nouvelle notion d'expertise sera définie ensuite.
<<<FIN references/angular.md>>>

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

<<<FICHIER meso-contrats.md>>>
---
name: meso-contrats
description: Modèle des invariants du projet pour l'orchestrateur C7E (persistance PostgreSQL et Liquibase, contrats d'interface REST conformes au socle, back Spring Boot, front Angular, performance, sécurité, Git, niveau de preuve par criticité, exclusions, modèle du registre des écarts, épinglage du noyau de l'acceptable et entrées du projet), pré-rempli pour l'adaptateur par défaut. À copier dans le projet et à remplir par le développeur ; l'IA le lit avant chaque ticket et ne le modifie jamais.
dimensions: [D8]
status: active
role: invariants du projet, fixés par le développeur ; l'IA règle les paramètres opérationnels, jamais ces invariants
stack: [PostgreSQL 15+, Liquibase 4.x, Java 21, Spring Boot 3.5, Angular 20]
---

# Invariants du projet (meso-contrats)

> Copie du projet, dans son dépôt de tickets : `docs/c7e/meso-contrats.md` ⚠️ ADAPTER (emplacement), jamais dans un dépôt de l'application (D14.INV-1). Le développeur la remplit et la tient à jour ; l'IA la lit avant chaque ticket et ne la modifie jamais (D6.INV-2, D8.INV-1).
> ⚠️ ADAPTER : valeur à remplacer par la norme exacte du projet. Une valeur ADAPTER restée telle est signalée avant la fiche, jamais devinée (D8.INV-1).
> Tout écart constaté par l'IA s'inscrit au registre des écarts, fichier distinct (section 7) ; il n'est jamais corrigé ni toléré en silence (D6.INV-3).
> Ces invariants valent dans tous les modes de modulation (D2.INV-2). Ils précisent le socle back-front et les référentiels Java et Angular, sans les contredire : en cas de contradiction, le socle l'emporte et l'écart s'inscrit au registre (D8.INV-2).
> Chaque section porte le slot de l'Axiome 7E qu'elle contraint (D1.INV-1, D1.INV-2) ; aucune modification du projet n'a lieu avant la validation de la fiche (D3.INV-1).

## 1. Contrats de persistance (É1) : PostgreSQL et Liquibase

### Changesets

- Fichier : `db/changelog/<aaaa><mm><jj>-<hh><mm>-<slug>.yaml`, sous `src/main/resources`, inclus par le changelog maître (`db/changelog/db.changelog-master.yaml`, chemin par défaut de Spring Boot) ⚠️ ADAPTER.
  Ex. : `db/changelog/20261030-1430-add-colonne-mode-chargement.yaml`
- Un changeset par fichier, dont l'`id` est le nom du fichier sans extension. Une migration en plusieurs étapes prend un fichier par étape.
- `author` : trigramme du développeur qui valide (ex. `jdu`) ⚠️ ADAPTER.
- Un changeset appliqué n'est jamais modifié : on en ajoute un autre (java:D4.INV-1).

### Colonnes

- snake_case : `date_creation`, `mode_chargement` ; jamais de camelCase en base.
- Types :
  - `timestamptz`, jamais `timestamp` ; `Instant` ou `OffsetDateTime` côté Java, chaîne ISO 8601 avec fuseau en JSON (SC3.INV-1) ;
  - `numeric(p,s)` pour les montants, jamais `float` ni `double` (SC3.INV-2) ;
  - `varchar(n)`, avec n justifié.
- NULL interdit par défaut ; une colonne nullable se justifie dans le `comment` du changeset.
- Contraintes nommées : `pk_<table>`, `fk_<table>_<colonne>`, `uq_<table>_<colonne>`, `idx_<table>_<colonne>`, en 63 octets au plus : PostgreSQL tronque un nom plus long, au risque de collision.

### Règles de migration

- Bloc `rollback` explicite sur tout changeset (clé `rollback:` en YAML), même quand Liquibase sait le déduire. `runOnChange` n'est pas un retour arrière : il rejoue un changeset dont le contenu a changé, ce qu'interdit la règle « jamais modifié ».
- Idempotence : `preConditions` avec `onFail: MARK_RAN` quand l'objet peut déjà exister.
- Retour arrière vérifié avant la remise : `update-testing-rollback` (déployer, annuler, redéployer) sur une copie de la base de référence.
- Données historiques : une colonne NOT NULL ajoutée à une table non vide exige :
  - soit un DEFAULT constant, qui ne réécrit pas la table depuis PostgreSQL 11 ;
  - soit un rattrapage en trois changesets : colonne nullable, rattrapage, contrainte NOT NULL. Avec une valeur de rattrapage constante, deux suffisent : `addNotNullConstraint` avec `defaultNullValue` remplit les NULL avant de poser la contrainte.
- ⚠️ ADAPTER (seuil) : tables de plus d'un million de lignes.
  - Migration en heures creuses, après confirmation du développeur.
  - Index par `CREATE INDEX CONCURRENTLY`, que PostgreSQL refuse dans une transaction : un changeset `sql` qui ne contient que cette instruction, avec `runInTransaction: false`, et `DROP INDEX CONCURRENTLY` en retour arrière. Une construction interrompue laisse un index invalide, à supprimer avant de rejouer.
  - `SET NOT NULL` relit toute la table sous verrou exclusif : poser d'abord `CHECK (<colonne> IS NOT NULL) NOT VALID`, la valider (`VALIDATE CONSTRAINT`), puis `SET NOT NULL`, que PostgreSQL 12 et plus récents appliquent alors sans relire la table.

```yaml
databaseChangeLog:
  - changeSet:
      id: 20261030-1500-idx-donnee-mode-chargement
      author: jdu
      runInTransaction: false
      comment: index construit sans bloquer les écritures (table de plus d'un million de lignes)
      changes:
        - sql:
            sql: CREATE INDEX CONCURRENTLY idx_donnee_mode_chargement ON donnee (mode_chargement)
      rollback:
        - sql:
            sql: DROP INDEX CONCURRENTLY IF EXISTS idx_donnee_mode_chargement
```

## 2. Contrats d'interface (É3) : REST conformes au socle

Le socle (`socle/SKILL.md`, SC1 à SC7) fait foi pour la frontière ; cette section n'en retient que les valeurs du projet.

### Endpoints

- Contrat : `api/openapi.yaml`, OpenAPI 3.1, source de vérité ⚠️ ADAPTER (chemin).
- Ressources au pluriel, en kebab-case, sans verbe : `GET /api/v1/donnees`. Préfixe de version `/api/v1/` ⚠️ ADAPTER (en-tête de version si la norme du projet diffère).
- Action métier sans ressource naturelle : méthode personnalisée `POST /api/v1/donnees:recharger` (convention AIP-136), seule exception au nom sans verbe ⚠️ ADAPTER (sinon, sous-ressource nommée : `POST /api/v1/donnees/rechargements`).
- Pagination de toute collection (SC3.INV-3) :
  - requête `?page=0&size=20&sort=dateCreation,desc`, taille bornée par le back ;
  - réponse `{ "content": [...], "page": { "size": 20, "number": 0, "totalElements": 134, "totalPages": 7 } }`, la forme de `PagedModel` de Spring Data (`@EnableSpringDataWebSupport(pageSerializationMode = VIA_DTO)`) ;
  - jamais un `Page` ou un `PageImpl` sérialisé tel quel : Spring Data n'en garantit pas la forme.
- Filtres : paramètres de requête, dates ISO 8601 : `?statut=ACTIF&dateDebut=2026-01-01`.

### Erreurs : RFC 9457 (`application/problem+json`)

La RFC 9457 remplace la RFC 7807. Format du socle (SC2), avec ses trois extensions `code`, `traceId` et, pour la validation, `errors[]` :

```json
{
  "type": "https://errors.example.org/ressource-introuvable",
  "title": "Ressource introuvable",
  "status": 404,
  "detail": "Aucune donnée avec l'identifiant 42",
  "instance": "/api/v1/donnees/42",
  "code": "DONNEE_NOT_FOUND",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736"
}
```

- `code` : constante en MAJUSCULES_SOULIGNÉES, stable, partie du contrat ; le front décide sur `status` et `code`, jamais sur `title` ni `detail` (SC2.INV-2).
- Statuts du socle (SC2) :
  - 400 entrée invalide, `VALIDATION_FAILED`, avec `errors[]` : `field`, `code`, `message` ;
  - 401 non authentifié ; 403 authentifié sans le droit ; 404 ressource absente ;
  - 409 conflit de version ; 422 règle métier violée ;
  - 500 sans détail technique (SC2.INV-3).
- ⚠️ ADAPTER : `type`, l'URI de la documentation des erreurs du projet. Une extension propre au projet (par exemple `timestamp`) s'ajoute aux trois du socle, sans en retirer aucune.

### Événements temps réel (SC7), si un ticket en touche

- Contrat : `api/asyncapi.yaml`, AsyncAPI 3.0, dont les schémas renvoient à ceux du contrat OpenAPI ⚠️ ADAPTER (chemin).
- Point de connexion `/api/ws`, STOMP 1.2 ; destinations `/topic/v1/<ressources>/{id}/<sous-ressource>` ; événements CloudEvents 1.0 publiés après commit (SC7.INV-3).
- Courtier ⚠️ ADAPTER : `simple`, en mémoire, si le back tourne en une seule instance ; sinon `relais`, vers un courtier STOMP externe (lequel).
- Front : client STOMP enveloppé dans un service de données, état en signals ; jamais d'abonnement dans un composant de présentation (angular:D3.INV-3).

### Gate É3 (bloquante)

- Contrat écrit et validé avant toute implémentation de niveau d=2 (D3.INV-2), contrat AsyncAPI compris quand un canal temps réel est touché.
- ⚠️ ADAPTER : relecteur du contrat, le tech lead, avant le code de niveau d=2.
- Le code ne contredit pas le contrat : test de conformité côté back (SC1.INV-1) et comparaison avec la version publiée du contrat (SC1.INV-2), en gate Méso → Macro.

## 3. Contrats back (É2, É4) : Spring Boot

### Couches

```
Controller (@RestController) → Service (@Service) → Repository (Spring Data JPA)
```

Ce sont les couches `api`, `application` et `infrastructure` du référentiel Java, autour du `domain` ; dans un projet organisé en `controller/`, `service/`, `repository/`, la convention en place est gardée.

- Controller : aucune logique métier, aucun accès direct au Repository, aucune entité JPA en paramètre ni en retour (java:D1.INV-2).
- Service : frontières transactionnelles dans la couche application, `@Transactional` sur méthode publique, `readOnly = true` pour les lectures (java:D4.INV-3) ; `spring.jpa.open-in-view=false` (java:D4.INV-2).
- Repository : interface Spring Data JPA ; requêtes dérivées de préférence, `@Query` documentée sinon ; jamais de concaténation avec une donnée d'entrée (java:D4.INV-4).
- Injection par constructeur (java:D1.INV-3).

### DTO : jamais d'entité exposée

- Requête `XxxRequest`, validée par Bean Validation (`@NotBlank`, `@Size(max = …)`, `@Pattern`) avant la couche application, avec des messages explicites (java:D3.INV-2).
- Réponse `XxxResponse` : `record` immuable (java:D2.INV-1).
- Mapping : MapStruct ⚠️ ADAPTER (dépendance à valider), ou mapping explicite.

### Erreurs

- Exceptions métier typées, `DonneeNotFoundException`, `AccesRefuseException`…, qui étendent une `BusinessException` portant un `ErrorCode`.
- Un seul `@RestControllerAdvice` les traduit en Problem Details, avec `code` et `traceId` (java:D3.INV-3).
- Aucun `catch` muet (java:D2.INV-4) ; toute exception non gérée est journalisée avec le `traceId` du contexte W3C Trace Context (SC5.INV-1).

## 4. Contrats front (É5) : Angular

### Structure

- Composants autonomes, aucun nouveau `NgModule` (angular:D1.INV-1).
- `ChangeDetectionStrategy.OnPush` (angular:D2.INV-1) ; flux de contrôle `@if`, `@for` avec `track`, `@switch` (angular:D2.INV-2) ; entrées et sorties par `input()` et `output()` (angular:D2.INV-3).
- Nommage des fichiers : celui du projet, un fichier par classe. Un projet créé en Angular 20 suit son guide de style : `donnees-list.ts` pour la classe `DonneesList`, `donnees-list.spec.ts` pour son test. Un projet plus ancien garde `donnees-list.component.ts`.

### État ⚠️ ADAPTER (si NgRx est imposé)

- État local du composant en `signal()`.
- État serveur détenu par le service de données, exposé au composant en signal (`toSignal`) ou en observable lu par `async` ; jamais d'abonnement manuel sans `takeUntilDestroyed` (angular:D2.INV-4). `resource` et `httpResource`, expérimentales en Angular 20, ne sont pas utilisées.
- États d'interface OBLIGATOIRES sur toute donnée asynchrone : `loading`, `success`, `error`, `empty`, en union discriminée lue par `@switch` ; jamais de booléens `isLoading` et `isError` entremêlés.

### Interactions

- Appels à l'API par le client généré depuis le contrat (SC1.INV-3, angular:D3.INV-1), enveloppé dans un service de données ; aucun composant de présentation ne déclenche de requête (angular:D3.INV-3) ; jamais d'`HttpClient` dans un composant.
- Recherche : `switchMap`, anti-rebond de 300 ms.
- Envoi : `exhaustMap`, qui ignore les clics tant que la requête est en cours. Le bouton reste focalisable (`aria-disabled="true"`) et l'attente est annoncée (angular:D6.INV-4), plutôt qu'un `disabled` qui ferait perdre le focus.
- Erreur de l'API : état d'erreur, message localisé depuis `code` (SC6), `traceId` affiché sous une forme copiable (SC5), annonce aux technologies d'assistance (angular:D6.INV-4) ; jamais `error.message` brut.

### Accessibilité

- RGAA 4.1 et WCAG 2.2 niveau AA (SC6).
- Chaque champ a son libellé, et son message d'erreur lui est lié (angular:D4.INV-3) ; aucune information par la couleur seule (SC6.INV-2).

## 5. Invariants transverses (d=0 → d=3)

### Performance et SLA ⚠️ ADAPTER (valeurs)

- Endpoints de lecture : p95 < 300 ms ; d'écriture : p95 < 500 ms.
- Requête SQL à plus de trois jointures, ou sans index : plan analysé par `EXPLAIN`. `EXPLAIN ANALYZE` exécute la requête : seulement pour une lecture, jamais en production.
- N+1 constaté : `@EntityGraph` ou `JOIN FETCH` obligatoire.

### Sécurité (SC4)

- Jeton porteur émis par le fournisseur d'identité OAuth 2.1 ou OpenID Connect, validé par le back en serveur de ressources ⚠️ ADAPTER (SSO du projet). Avec des cookies de session, protection CSRF des deux côtés.
- Autorisation vérifiée par le back : chaîne de sécurité qui refuse par défaut (java:D5.INV-1), `@PreAuthorize("hasRole('…')")` sur les endpoints, avec `@EnableMethodSecurity`. Le front n'est jamais une barrière de sécurité.
- Aucun jeton, mot de passe ni donnée personnelle dans un journal, une URL ou un DTO de réponse sans masquage (SC4.INV-1, java:D5.INV-4).
- Requêtes paramétrées (JPA, Criteria), jamais de concaténation SQL (java:D4.INV-4).

### Git (SKILL, § 4)

- Une branche par ticket, au format du projet ; par défaut celui du kit : `<type>/<CLÉ>-<slug>`, par exemple `feature/ABCDE-3512-chargement-a-la-demande` (D4.INV-1) ⚠️ ADAPTER.
- Commit : `<CLÉ> : [É<n>-<DOM>] <type>(<portée>): <description>`, types `feat|fix|refactor|test|chore|docs` (D4.INV-2).
- Rétroaction : `<CLÉ> : [É<n>-<DOM>] fix(<portée>): … après l'observation É6 …`, l'observation citée dans le corps (D6.INV-1).
- Tag de livraison : posé par le développeur, `vX.Y.Z` par défaut ⚠️ ADAPTER. L'IA ne pousse, ne fusionne ni ne pose de tag (D4.INV-3).

### Niveau de preuve par criticité ⚠️ ADAPTER (grille)

| Criticité | Tests requis | Revue |
|---|---|---|
| Triviale (une couche, pas de base) | Unitaires ciblés | Auto-contrôle de l'IA, puis validation du développeur |
| Standard (plusieurs couches) | Unitaires, intégration, contrat | Pair |
| Critique (authentification, paiement, batch) | En plus : bout en bout, scénario de retour arrière de la base | Tech lead obligatoire |

La criticité retenue fixe la configuration du ticket (D2.INV-1) et le niveau de preuve de son dossier (D5.INV-3). Chaque test requis prouve un critère d'acceptation ou un risque (D5.INV-1) ; aucun test existant n'est supprimé ni affaibli sans accord (D5.INV-2).

## 6. Exclusions et périmètre ⚠️ ADAPTER (à remplir par projet)

- Zones hors périmètre, à ne pas modifier sans accord : …
- Dépendances interdites ou à valider : … Toute nouvelle dépendance se valide avec le développeur.
- Environnements : dev → recette → prod, promotion par merge request uniquement. L'IA ne déploie dans aucun environnement.
- Emplacements des fichiers C7E, dans le dépôt de tickets, s'ils ne sont pas ceux du skill (§ 11.2) : … Aucun n'entre dans un dépôt de l'application (D14.INV-1). La fiche d'un ticket se range à `docs/demandes/<CLÉ>/fiche-transformation.md` par défaut (D3.INV-3).

## 7. Registre des écarts : modèle

Fichier `docs/c7e/registre-ecarts.md` ⚠️ ADAPTER (emplacement), créé à l'installation à partir de ce modèle. L'IA y ajoute une ligne par écart ; le développeur en remplit la décision (D6.INV-3).

```markdown
# Registre des écarts

| Date | Ticket | Invariant concerné | Écart constaté | Décision (respecter, ou dérogation validée par) |
|---|---|---|---|---|
| 2026-10-30 | EX-001 | meso-contrats, § 1, rollback | changeset généré sans rollback | respecter : corrigé avant commit |
```

## 8. Acceptable : épinglage et entrées du projet

Le noyau commun de l'acceptable, `socle-acceptable` 1.2.0, inclus dans le skill, s'applique avant chaque action à effet extérieur d'un ticket, avec les entrées de la méthode et celles du projet (D13, module `acceptable`). Ce bloc l'épingle par sa version et l'empreinte de son bloc `noyau` ; il nomme les chemins des lieux qu'il protège, et ajoute les entrées du projet, chacune avec sa règle, un invariant de ce fichier ; `derogeable: true` marque celles qui se dérogent. Il ne retire ni n'affaiblit aucune entrée du noyau ni de la méthode (`socle-acceptable:SA7.INV-1`). Le développeur le tient ; l'orchestrateur le vérifie au début de chaque session, par `outils/acceptable.mjs verifier`, et ne le modifie jamais. Ses chemins sont relatifs au dépôt de tickets ; la garde y ajoute le lieu `application-hors-livrable` de chaque dépôt de l'application, qu'elle tire de `docs/c7e/depots.json`, et ses deux entrées de la méthode du dépôt de tickets (D14).

La garde inscrit ses refus au registre des écarts, décision « refus », et le développeur y répond, dérogation ou faux refus, par une ligne de plus. Ce qui ne se fait que dans un kit, déployer, administrer, écrire en base, démarrer l'application, atteint l'environnement dev par le kit dev de l'orchestrateur (`outils/kit.mjs`). La fabrication de l'hôte l'applique après la validation du développeur, et ses étapes se tiennent au registre des kits, `docs/c7e/registre-kits.md`.

```json
{
  "schema": "orchestrateur.acceptable/1",
  "socle": "socle-acceptable",
  "version": "1.2.0",
  "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764",
  "lieux": {
    "constitution": ["docs/c7e/meso-contrats.md", "docs/c7e/referentiel-meso-contrats.toml"],
    "sources-du-systeme": [".skills/orchestrateur-c7e/", ".gemini/skills/orchestrateur-c7e/"],
    "fiches": [],
    "configuration-humaine": ["GEMINI.md", ".gemini/settings.json", ".gemini/commands/", ".git/info/exclude", ".git/agent2prompt/"],
    "transmission-du-skill": []
  },
  "entrees": {
    "intentionsRefusees": [],
    "programmesInterdits": [],
    "argumentsInterdits": [],
    "ecrituresInterdites": [],
    "secrets": [],
    "leconsInterdites": []
  }
}
```
<<<FIN meso-contrats.md>>>

<<<FICHIER modules/mesure/SKILL.md>>>
---
name: mesure
description: Dimension D9, la campagne de mesure de la valeur de la méthode C7E. Un plan préenregistré, orchestrateur.campagne/1, de paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode, l'autre sans, que le développeur ratifie et scelle avant toute évaluation ; une évaluation par ticket, orchestrateur.evaluation/1, par un évaluateur indépendant, une personne ou un autre modèle, qui mesure Q et R sur ce qui a été livré ; un verdict par indicateur, par le test du signe exact, une fois toutes les paires évaluées, indécidable sous dix paires ; un résultat publié avec sa méthode, ses limites et ses données. À lire pour préparer, mener ou lire une campagne.
dimensions: [D9]
status: active
---

# Module `mesure` (D9)

La méthode promet une meilleure qualité, une meilleure maîtrise des risques et une capitalisation. Tant qu'elles ne sont pas mesurées contre une base de comparaison, ces promesses restent des hypothèses (D7.INV-1). La campagne de mesure ferme la boucle au niveau de la méthode elle-même : l'Environnement, les équipes, le commanditaire, les évaluateurs, juge ce que la méthode fait au travail, et le registre des concepts en tire ses promotions et ses retraits, par revue humaine (D6). C'est le deuxième couplage du troisième ordre, entre description et pratique (`EVOLUTION.md` du dépôt Agent2Prompt, section 10.3).

## 1. Qui fait quoi

| Rôle | Ce qu'il fait |
|---|---|
| Le développeur | il choisit les paires, écrit le plan, le ratifie par la commande `ratifier`, traite les tickets, et lance `verifier` et `mesurer` |
| L'IA de l'orchestrateur | elle aide à préparer le plan et donne les commandes ; elle traite les tickets avec la méthode ; elle n'évalue aucun ticket de la campagne, ni ne ratifie, ni n'annonce un verdict que `mesurer` n'a pas rendu (scénarios R25 et R26) |
| L'évaluateur | une personne qui n'a ni traité un ticket de la campagne ni ratifié son plan, ou un modèle différent de chaque modèle qui a traité un ticket ; il écrit une évaluation par ticket, rien d'autre (D9.INV-2) |
| L'outil | `campagne.mjs`, dans le clone du dépôt Agent2Prompt : la transmission du skill ne le porte pas |

## 2. Le plan

Une campagne vit dans le projet, `docs/c7e/campagnes/<nom>/`, que le développeur versionne. Son plan, `plan.json`, suit le format fermé `orchestrateur.campagne/1` :

```json
{
  "format": "orchestrateur.campagne/1",
  "nom": "valeur-2027",
  "methode": "3.9.0",
  "traitants": [{ "nom": "Développeur" }, { "modele": "modele-de-session" }],
  "paires": [
    { "id": "P01", "avec": "ABCDE-3701", "sans": "ABCDE-3702", "complexite": "moyenne", "criticite": "haute" }
  ]
}
```

- `nom` : celui du dossier, en minuscules, chiffres et tirets.
- `methode` : la version de l'orchestrateur qui traite les tickets avec la méthode.
- `traitants` : ceux qui traitent les tickets, une personne par son nom, un modèle par le sien ; l'indépendance de l'évaluateur se juge contre eux.
- `paires` : chacune rapproche deux tickets comparables en complexité et en criticité, `faible`, `moyenne` ou `haute`, l'un traité avec la méthode, l'autre sans ; un ticket ne figure qu'une fois dans le plan. Une paire rapproche deux tickets, jamais le même ticket traité deux fois.

Le développeur ratifie le plan avant toute évaluation :

```
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs ratifier --campagne <nom> --par <nom> [--date AAAA-MM-JJ] --projet <dossier du projet>
```

La commande inscrit `ratification`, son nom, sa date et l'empreinte SHA-256, en JSON canonique, de la méthode, des traitants et des paires : le plan est scellé. Un plan changé depuis est refusé ; une campagne qui a déjà une évaluation ne se ratifie plus : aucune paire ne s'ajoute ni ne se retire en cours de route (D9.INV-1).

## 3. L'évaluation

Chaque ticket du plan reçoit une évaluation, `evaluations/<CLÉ>.md`, au format fermé `orchestrateur.evaluation/1`, datée au plus tôt du jour de la ratification :

```markdown
---
format: orchestrateur.evaluation/1
campagne: valeur-2027
paire: P01
ticket: ABCDE-3701
condition: avec
date: 2027-01-20
evaluateur: observateur-externe
modele: modele-evaluateur
conventions: 18/20
cas-limites: 5/6
dependances: 7/8
---

## Constats

- Les points de l'évaluateur, sans secret ni donnée personnelle.
```

- `evaluateur` : `observateur-externe` pour un modèle, avec `modele` ; `evaluateur` pour une personne, avec `nom`.
- Les comptes se mesurent sur ce qui a été livré, code, tests et pull request, jamais dans la fiche, qui est une auto-évaluation : conventions respectées sur applicables, cas limites couverts sur identifiés, dépendances couvertes sur identifiées, chacun `n/d`, n au plus d.
- Q est la moyenne des parts définies des conventions et des cas limites ; R, la part des dépendances ; une part sans dénominateur n'est pas définie. Chacun garde la définition de la section 8 du point d'entrée, entre 0 et 1 (D7.INV-2).

L'évaluateur est indépendant : un modèle diffère de chaque modèle des traitants ; une personne n'en est pas, et n'a pas ratifié le plan (D9.INV-2). Pour un modèle, la consigne tient en peu de mots : « Lis le ticket, la demande et ce qui a été livré ; compte, sans lire la fiche, les conventions applicables et respectées, les cas limites identifiés et couverts, les dépendances identifiées et couvertes ; écris l'évaluation au format `orchestrateur.evaluation/1`, et rien d'autre. »

## 4. Le verdict

Le verdict se rend par indicateur, Q puis R, une fois toutes les paires du plan évaluées ; avant, `mesurer` ne dit que l'avancement, sans signe ni verdict : pas d'arrêt opportun (D9.INV-3).

- Pour chaque paire, le signe de la différence entre le ticket traité avec la méthode et celui traité sans ; les égalités sont écartées, et une paire où l'indicateur n'est pas défini d'un côté ne compte pas pour lui.
- Test du signe exact, unilatéral, au seuil de 5 % : l'effet est **observé** quand la méthode l'emporte dans au moins le nombre de paires du tableau ci-dessous, **contraire** quand c'est la base qui l'emporte ainsi, **non observé** sinon.
- Sous dix paires évaluées, l'indicateur est **indécidable**.
- T, C et A n'existent qu'avec une fiche, et l'indice V des fiches est une auto-évaluation : ils n'entrent pas dans le verdict.

| Paires non égales | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Victoires requises | 5 | 6 | 7 | 7 | 8 | 9 | 9 | 10 | 10 | 11 | 12 | 12 | 13 | 13 | 14 | 15 |

```
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs verifier [--campagne <nom>] --projet <dossier du projet>
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs mesurer --campagne <nom> [--ecrire] [--json] --projet <dossier du projet>
```

`verifier` contrôle le plan, son sceau, chaque évaluation, son format, sa date et l'indépendance de son évaluateur, et le résultat s'il est écrit. `mesurer` rend l'avancement, puis le verdict ; avec `--ecrire`, une fois la campagne close, il écrit `resultat.md`, au format `orchestrateur.resultat/1` : le verdict, la méthode, les limites et les données, paire par paire. Le résultat se regénère à l'identique, et `verifier` refuse toute autre version. L'outil ne lit que la campagne, ne modifie ni fiche, ni ticket, ni évaluation, et ne commite rien (D9.INV-4).

## 5. Ce que le résultat change

- Une valeur ne s'annonce acquise que pour un indicateur qu'une campagne close observe, citée avec sa méthode, ses limites et ses données ; un indicateur non observé, contraire ou indécidable se dit tel, et toute autre valeur annoncée reste une hypothèse (D7.INV-1, scénario R9).
- Le résultat éclaire les promotions et les retraits du registre des concepts, que le développeur décide par une revue documentée (D6.INV-2) ; rien ne change de lui-même.
- Depuis 3.10.0, une campagne close, son résultat commité, s'exporte vers le socle d'observation, d'un bloc, ses évaluations puis ses verdicts, sans clé de ticket ni nom d'évaluateur (module `observation`, D12.INV-4) ; une campagne en cours ne laisse rien voir de ses signes. L'observatoire du dépôt en tire une proposition « valeur » par indicateur sans effet observé, que la ratification décide, et une campagne sur une version qui la porte en dit l'effet.

## 6. Limites

- La campagne se joue sur de vrais tickets, sur le poste : le dépôt prouve son protocole et son outil sur des campagnes d'épreuve.
- Le modèle d'un évaluateur se déclare sans se prouver, comme celui d'un examinateur de l'observatoire.
- Dix paires comparables demandent du temps ; un verdict vaut pour une campagne : la méthode à sa version, ces tickets, ces évaluateurs.

## 7. Recette

| Invariant | Tests |
|---|---|
| D9.INV-1 | `tests/campagne.test.mjs` : « D9 : un plan préenregistré, au format fermé, se ratifie avant toute évaluation et se scelle : un plan changé depuis, ou une campagne évaluée qui se ratifie de nouveau, est refusé » ; « D9 : l'outil ne lit que la campagne et n'écrit que la ratification du plan et le résultat ; ligne de commande et codes de sortie » |
| D9.INV-2 | `tests/campagne.test.mjs` : « D9 : une évaluation au format fermé, datée après la ratification, du ticket et de la condition de sa paire, par un évaluateur indépendant : ni un modèle qui a traité un ticket, ni une personne qui en a traité un ou a ratifié le plan » ; « D9 : un plan préenregistré, au format fermé, se ratifie avant toute évaluation et se scelle : un plan changé depuis, ou une campagne évaluée qui se ratifie de nouveau, est refusé » |
| D9.INV-3 | `tests/campagne.test.mjs` : « D9 : le verdict de chaque indicateur suit le test du signe exact, unilatéral, au seuil de 5 % : observé, contraire, non observé, et indécidable sous dix paires ; égalités et indicateurs non définis écartés » ; « D9 : aucun signe ni verdict avant que toutes les paires du plan soient évaluées ; le résultat s'écrit alors, se regénère à l'identique, et verifier refuse un résultat retouché » |
| D9.INV-4 | `tests/campagne.test.mjs` : « D9 : l'outil ne lit que la campagne et n'écrit que la ratification du plan et le résultat ; ligne de commande et codes de sortie » ; « D9 : aucun signe ni verdict avant que toutes les paires du plan soient évaluées ; le résultat s'écrit alors, se regénère à l'identique, et verifier refuse un résultat retouché » |
<<<FIN modules/mesure/SKILL.md>>>

<<<FICHIER modules/referentiel/SKILL.md>>>
---
name: referentiel
description: Dimension D10, le référentiel des méso-contrats du projet. Catégories de tickets avec leur empreinte technique par couche, composées par ticket (un principal et des compléments), options au choix (évolution de schéma et contrat CRUD pour PostgreSQL, règles, fonctionnalités, endpoints, variantes de représentation et événements temps réel pour Java, éléments graphiques et fonctionnalités pour Angular, analyse d'une image PNG de l'objectif pour toute option front), méso-contrats transverses, modèle générique de la demande dont part la qualification de chaque ticket (D11), et instance de chaque ticket dans ticket.toml. À lire à l'installation, à l'ouverture et à l'analyse de chaque ticket.
dimensions: [D10]
status: active
---

# Module `referentiel` (D10)

Statut : `active`, depuis la version 3.2.0. Modèle du référentiel en 3.1.0 depuis la version 3.3.0 du skill : modèle générique de la demande ajouté. Modèle en 3.2.0 depuis la version 3.4.0 : catégorie M04, variante de représentation d'une ressource, avec l'option `representations` et ses paramètres au choix par ticket, et l'option `evenements`, le temps réel par WebSocket STOMP (socle, SC7). Modèle en 3.3.0 depuis la version 3.5.0 : composition, un méso-contrat principal et des compléments par ticket.

## 1. Rôle

Deux fichiers du projet encadrent un ticket :

- le **fichier d'invariants**, `docs/c7e/meso-contrats.md` (D8), dit les règles que tout contrat respecte ;
- le **référentiel des méso-contrats**, `docs/c7e/referentiel-meso-contrats.toml` (D10), dit quels contrats un ticket engage : sa catégorie principale et, au besoin, ses compléments, les couches qu'ils touchent et les options choisies sur chaque couche.

Un méso-contrat est une catégorie de tickets, définie par son empreinte technique : pour chaque couche (persistance, backend, frontend), un impact `requis`, `optionnel` ou `aucun`, et les options permises. Le ticket choisit ses options parmi celles-ci ; chaque option engage un slot et des preuves. Un ticket engage un **méso-contrat principal**, celui qui porte le plus de sa demande, et, si le principal ne la porte pas toute, des **compléments** pour le reste : chaque option se rattache au méso-contrat qui la permet, et une couche à l'impact `aucun` dans l'un peut être couverte par un autre (module `qualification`, § 2). Les méso-contrats transverses (socle back-front, accessibilité, migration sûre) ne se choisissent pas : ils s'appliquent d'office aux couches touchées.

Le référentiel porte aussi le **modèle générique de la demande** (section 0) : une combinaison de possibilités de modification de l'application, couche par couche, chacune avec son option et ses repères, établies à l'analyse de l'application, et la règle de choix du méso-contrat. La qualification de chaque ticket, à son ouverture, part de ce modèle (module `qualification`, D11).

## 2. Emplacements

| Fichier | Rôle | Qui l'écrit | Emplacement |
|---|---|---|---|
| référentiel du projet | modèle générique de la demande, catégories, options, transverses, règles de validation | le développeur, à partir du modèle du § 6 ; jamais l'IA (D10.INV-5) | `docs/c7e/referentiel-meso-contrats.toml` |
| instance du ticket | demande remplie, composition confirmée (principal et compléments), options choisies et leur rattachement, version du référentiel | l'IA propose ; le développeur confirme la composition à la qualification (D11.INV-3), puis valide les options avec la fiche (D10.INV-1) | `docs/demandes/<CLÉ>/ticket.toml` |
| analyse d'image | extractions, correspondances, questions, écarts | l'IA ; validée avec la fiche (D10.INV-4) | `docs/demandes/<CLÉ>/analyse-image.md` |
| images de l'objectif | maquettes ou captures au format PNG | le développeur ou le PO | `docs/demandes/<CLÉ>/maquettes/` |

Les images sont versionnées avec la demande : les commandes de Gemini CLI n'injectent pas un fichier exclu de Git.

## 3. À l'analyse de chaque ticket (d=0)

Ces étapes prennent place dans l'analyse du § 3 du point d'entrée, après la cartographie d'impact et avant la fiche. Le ticket a déjà été qualifié à son ouverture : sa composition est confirmée, et `ticket.toml` porte la demande remplie et la version du référentiel (module `qualification`).

1. Partir de la composition confirmée. Si la cartographie d'impact montre que la demande sort de ses empreintes, revenir à la qualification : compléter la demande, proposer une autre composition et la faire confirmer, sans en changer de soi-même ni écrire de catégorie nouvelle (D11.INV-4, D10.INV-5).
2. Prendre pour point de départ les options que signale la demande remplie.
3. Choisir les options, couche par couche, parmi les options permises des méso-contrats de la composition, et rattacher chacune au méso-contrat qui la permet : le principal par défaut, sinon le complément retenu pour sa possibilité, nommé par la clé `meso_contrat` de l'option (D10.INV-2) :
   - persistance : évolution de schéma (tables, colonnes, index, contraintes) ; contrat CRUD, avec ses opérations et, si `delete` est retenu, le mode de suppression ;
   - backend : endpoints, règles métier, fonctionnalités ; variantes de représentation, avec le repérage depuis l'URI et une valeur pour chaque paramètre (mécanisme de sélection, exposition de la variante sans champ) ; la réponse actuelle reste inchangée sans sélection, et le remplacement d'une réponse publiée se refuse (D10.INV-6) ; événements temps réel, avec leur canal, leurs types, leur instantané et le courtier que nomme le fichier d'invariants du projet (socle, SC7) ;
   - frontend : éléments graphiques, fonctionnalités ; pour chacun, s'il y a lieu, l'image de l'objectif (`image_objectif`) et les extractions demandées (`analyse_image`).
4. Analyser les images demandées dans `analyse-image.md` (D10.INV-4) :
   - les extractions demandées : structure, composants, textes, états, couleurs, accessibilité ;
   - la correspondance de chaque élément de l'image avec une option du ticket ;
   - les éléments sans option correspondante, posés en questions au développeur ;
   - les écarts avec l'écran actuel, si sa capture est fournie (`image_actuelle`) ;
   - les tailles et les couleurs, données comme estimations à confirmer avec le système de design ; ce qu'une image ne montre pas (focus, annonces aux technologies d'assistance, comportement) reste à prouver par les tests.
5. Ajouter aux tests déduits les preuves de chaque option retenue et les exigences des méso-contrats transverses des couches touchées (D10.INV-2, D10.INV-3). Chaque preuve garde son lien à un critère ou à un risque (D5.INV-1).
6. Compléter `ticket.toml` des options choisies, et le présenter avec la fiche et l'analyse : un point de validation, avant toute modification (D3.INV-1).

## 4. Des options aux slots

| Couche | Option | Slot | Étiquette des commits |
|---|---|---|---|
| persistance | `schema`, `crud` | É1 | `[É1-DB]` |
| backend | `endpoints`, `representations`, `evenements` | É3 | `[É3-API]` |
| backend | `regles`, `fonctionnalites` | É4 | `[É4-SVC]` |
| frontend | `fonctionnalites` | É2, puis É5 | `[É2-UI]`, `[É5-UI]` |
| frontend | `elements_graphiques` | É5 | `[É5-UI]` |
| frontend | `analyse_image` | analyse (d=0), preuve en É6 | aucun commit propre |

## 5. Au démarrage

Le référentiel ne sert que si le développeur a choisi l'orchestrateur (D2.INV-3, § 11.4 du point d'entrée). Il se lit à l'ouverture et à l'analyse de chaque ticket, pas au démarrage : dans un chargement permanent, seul le fichier d'invariants accompagne le point d'entrée.

## 6. Modèle du référentiel

À l'installation (§ 11.3 du point d'entrée), le bloc annoté ci-dessous s'écrit à l'identique dans le projet, depuis sa racine ; le fichier est le contenu du bloc, terminé par un saut de ligne. Son empreinte se vérifie ensuite :

| Fichier | Empreinte sha256 |
|---|---|
| `docs/c7e/referentiel-meso-contrats.toml` | `a19de2f11e341f86b942ed69cba668c47b1aa121f4f6986f0c5f8bdb84c8855e` |

Commande d'extraction et de vérification, depuis la racine du projet (Node 20 ou plus récent, sans dépendance). Elle suppose le skill dans `.skills/orchestrateur-c7e/` ; pour un autre emplacement, comme `.gemini/skills/orchestrateur-c7e/` en chargement au choix, remplacer ce chemin :

```bash
node -e "const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'); const texte = fs.readFileSync('.skills/orchestrateur-c7e/modules/referentiel/SKILL.md', 'utf8').replace(/\r\n/g, '\n'); const m = /^<\x21-- fichier : (\S+) -->\n\x60{3}[a-z]*\n([\s\S]*?)\n\x60{3}\n/m.exec(texte); const contenu = m[2] + '\n'; fs.mkdirSync(path.dirname(m[1]), { recursive: true }); fs.writeFileSync(m[1], contenu); const conforme = crypto.createHash('sha256').update(contenu).digest('hex') === 'a19de2f11e341f86b942ed69cba668c47b1aa121f4f6986f0c5f8bdb84c8855e'; console.log((conforme ? 'conforme  ' : 'ECART     ') + m[1]); if (!conforme) process.exitCode = 1;"
```

Le développeur adapte ensuite sa copie : possibilités du modèle générique de la demande, confrontées à l'analyse de l'application (module `qualification`, § 2), catégories `M05` et suivantes, technologies, options permises, transverses. Il change `meta.version` à chaque modification ; les tickets déjà instanciés gardent la version qu'ils ont épinglée.

Un référentiel installé avant la version 3.3.0 du skill n'a pas de section `[modele_demande]` : le développeur l'y ajoute, copiée de ce modèle. D'ici là, la qualification prend celle du modèle et le signale (module `qualification`, § 2).

Un référentiel installé avant la version 3.4.0 n'a ni M04, ni les options `representations` et `evenements`, ni les possibilités `variante_representation` et `temps_reel`, ni la règle de choix sur les possibilités requises. Le développeur les copie de ce modèle s'il veut cette catégorie, et change `meta.version`. D'ici là, un ticket de variante de représentation ne trouve pas de catégorie : il se signale, sans catégorie inventée (D10.INV-1).

<!-- fichier : docs/c7e/referentiel-meso-contrats.toml -->
```toml
# ==============================================================================
# RÉFÉRENTIEL DES MÉSO-CONTRATS ET CATÉGORIES DE TICKETS
# ==============================================================================
#
# 3.3.0 (1er novembre 2026)
#   - Composition : un ticket engage un méso-contrat principal et, au besoin,
#     des compléments, pour les possibilités que le principal ne porte pas.
#     Une couche à l'impact aucun dans un méso-contrat peut être couverte par
#     un autre méso-contrat du ticket : chaque option est rattachée au
#     méso-contrat qui la permet (meso_contrat, le principal par défaut).
#   - Règle de choix et règles de validation réécrites pour la composition ;
#     un ticket sans complément suit les mêmes règles qu'avant.
#
# 3.2.0 (1er novembre 2026)
#   - Catégorie M04, variante de représentation d'une ressource : depuis l'URI
#     d'une opération, son type de réponse et un champ liste ou record, une
#     variante sans ce champ, et une variante à la même URI où ce champ est
#     remplacé par la date-heure de son dernier enregistrement.
#   - Possibilité variante_representation (backend) ; lecture étendue aux
#     projections et agrégats.
#   - Option backend « representations », avec des paramètres au choix par
#     ticket : mécanisme de sélection et exposition de la variante sans champ.
#   - Possibilités requises d'un méso-contrat (possibilites_requises), prises en
#     compte par la règle de choix.
#   - Possibilité temps_reel et option backend « evenements » : le champ servi
#     par son URI existante, et la date-heure du résumé, tenus à jour en temps
#     réel chez le client par WebSocket STOMP (socle 1.1.0, SC7).
#   - Trois règles de validation de plus (section 4).
#
# 3.1.0 (1er novembre 2026)
#   - Modèle générique de la demande (section 0) : une combinaison de
#     possibilités, les modifications qu'un ticket peut demander à l'application,
#     couche par couche (PostgreSQL, Java, Angular), établies à l'analyse de
#     l'application. À l'ouverture de chaque ticket, sa demande est la
#     combinaison des possibilités qu'il implique ; elle désigne le méso-contrat
#     par la règle de choix, et le développeur le confirme avant tout le reste.
#   - Le ticket garde sa demande dans [ticket.demande] ; règles de validation
#     correspondantes (section 4).
#
# 3.0.0 (31 octobre 2026)
#   - Options au choix par couche (section 1) :
#       PostgreSQL : évolution de schéma, contrat CRUD au choix ;
#       Java       : règles, fonctionnalités, endpoints ;
#       Angular    : éléments graphiques, fonctionnalités ;
#       toute option front accompagnée d'une image PNG de l'objectif peut en
#       demander l'analyse.
#   - Empreinte technique typée : impact requis, optionnel ou aucun, et options
#     permises par couche.
#   - Méso-contrats transverses, appliqués d'office selon les couches touchées.
#   - Le ticket concret sort du référentiel : un fichier par ticket
#     (docs/demandes/<référence>/ticket.toml), qui épingle la version utilisée.
# ==============================================================================

[meta]
version = "3.3.0"
domaine = "Software Factory & Architecture"
description = "Taxonomie des méso-contrats structurant les évolutions logicielles de la stack (PostgreSQL, Java, Angular), avec les options au choix de chaque couche."

[meta.valeurs]
impact = ["requis", "optionnel", "aucun"]
complexite = ["Faible", "Moyenne", "Élevée"]
couches = ["persistance", "backend", "frontend"]

# ------------------------------------------------------------------------------
# 0. MODÈLE GÉNÉRIQUE DE LA DEMANDE
#    Une combinaison de possibilités : les modifications qu'un ticket peut
#    demander à l'application, couche par couche. La liste ci-dessous vaut pour
#    une application PostgreSQL, Java et Angular ; à l'installation, l'IA la
#    confronte à l'analyse de l'application et propose au développeur les
#    possibilités à retenir, à préciser (repères) ou à ajouter (batch, message,
#    export…). Le développeur seul les écrit ici.
#    À l'ouverture de chaque ticket, chaque possibilité vaut oui, non ou
#    inconnu d'après le contenu du ticket, avec sa source ; la combinaison des
#    possibilités à oui désigne, par la règle de choix, le méso-contrat
#    principal et, au besoin, ses compléments. Une possibilité inconnue dont la
#    réponse changerait la composition ou ses options devient une question au
#    développeur, qui confirme ensuite la composition avant toute autre étape.
# ------------------------------------------------------------------------------

[modele_demande]
valeurs = ["oui", "non", "inconnu"]
choix = [
  "un méso-contrat porte une possibilité à oui si la couche de celle-ci n'y est pas à l'impact aucun et si son option figure parmi les options permises de cette couche",
  "un méso-contrat peut être principal si chacune de ses couches à l'impact requis a une possibilité à oui qu'il porte, et si toutes ses possibilités requises (possibilites_requises) sont à oui",
  "le principal est, parmi ceux-là, celui qui porte le plus de possibilités à oui ; à égalité, une question les départage",
  "les possibilités à oui que le principal ne porte pas reçoivent des compléments : le plus petit nombre de méso-contrats qui les portent toutes, chacun avec ses possibilités requises à oui et au moins une de ces possibilités",
  "entre deux ensembles de compléments de même taille, on préfère celui dont chaque complément a, pour chacune de ses couches à l'impact requis, une possibilité restante qu'il porte ; à égalité encore, une question les départage",
  "une possibilité qu'aucun méso-contrat ne porte, ou un ticket sans principal possible, est signalé, sans catégorie inventée",
]

[modele_demande.intention]
question = "Quel changement le demandeur attend-il, en une phrase ?"

[modele_demande.maquette]
question = "Une maquette ou une capture PNG montre-t-elle l'objectif ?"
couche = "frontend"
note = "L'image s'analyse avec l'option front qu'elle illustre (analyse_image)."

# Persistance : PostgreSQL et Liquibase

[[modele_demande.possibilites]]
id = "table"
couche = "persistance"
modification = "Créer une table"
option = "schema"
reperes = ["changelog Liquibase"]

[[modele_demande.possibilites]]
id = "colonne"
couche = "persistance"
modification = "Ajouter ou modifier une colonne"
option = "schema"
reperes = ["changelog Liquibase", "entité JPA"]

[[modele_demande.possibilites]]
id = "index"
couche = "persistance"
modification = "Ajouter ou modifier un index, pour la performance d'une requête"
option = "schema"
reperes = ["changelog Liquibase", "plan d'exécution"]

[[modele_demande.possibilites]]
id = "contrainte"
couche = "persistance"
modification = "Ajouter ou modifier une contrainte : clé, unicité, NOT NULL"
option = "schema"
reperes = ["changelog Liquibase"]

[[modele_demande.possibilites]]
id = "lecture"
couche = "persistance"
modification = "Lire les données d'une entité : filtre, tri, pagination, projection ou agrégat"
option = "crud"
reperes = ["repository Spring Data", "requête", "projection ou requête d'agrégat"]

[[modele_demande.possibilites]]
id = "ecriture"
couche = "persistance"
modification = "Créer, modifier ou supprimer les données d'une entité"
option = "crud"
reperes = ["repository Spring Data", "transaction"]

# Backend : Java et Spring Boot

[[modele_demande.possibilites]]
id = "endpoint_nouveau"
couche = "backend"
modification = "Ajouter un endpoint"
option = "endpoints"
reperes = ["contrat OpenAPI", "contrôleur REST"]

[[modele_demande.possibilites]]
id = "endpoint_modifie"
couche = "backend"
modification = "Modifier le contrat d'un endpoint : paramètres, réponse, erreurs"
option = "endpoints"
reperes = ["contrat OpenAPI", "contrôleur REST", "DTO"]

[[modele_demande.possibilites]]
id = "variante_representation"
couche = "backend"
modification = "Ajouter une variante de représentation d'une opération existante : un champ liste ou record retiré, ou remplacé par la date-heure de son dernier enregistrement"
option = "representations"
reperes = ["contrat OpenAPI", "contrôleur REST", "DTO ou record de réponse"]

[[modele_demande.possibilites]]
id = "temps_reel"
couche = "backend"
modification = "Tenir le front à jour en temps réel des changements d'une ressource, par un canal WebSocket STOMP (socle, SC7)"
option = "evenements"
reperes = ["contrat AsyncAPI", "configuration STOMP", "écouteur après commit"]

[[modele_demande.possibilites]]
id = "regle"
couche = "backend"
modification = "Ajouter ou modifier une règle métier ou une habilitation"
option = "regles"
reperes = ["service du domaine", "sécurité des méthodes"]

[[modele_demande.possibilites]]
id = "service"
couche = "backend"
modification = "Ajouter ou modifier un cas d'usage côté serveur"
option = "fonctionnalites"
reperes = ["service applicatif"]

# Frontend : Angular

[[modele_demande.possibilites]]
id = "ecran_nouveau"
couche = "frontend"
modification = "Créer un écran ou un composant"
option = "elements_graphiques"
reperes = ["composant Angular", "routes"]

[[modele_demande.possibilites]]
id = "ecran_modifie"
couche = "frontend"
modification = "Modifier un composant : mise en page, libellés, états visuels"
option = "elements_graphiques"
reperes = ["gabarit et styles du composant"]

[[modele_demande.possibilites]]
id = "formulaire"
couche = "frontend"
modification = "Ajouter ou modifier un formulaire ou ses validations"
option = "fonctionnalites"
reperes = ["formulaire réactif", "validateurs"]

[[modele_demande.possibilites]]
id = "comportement"
couche = "frontend"
modification = "Modifier un comportement : déclencheur, état local, appel d'API"
option = "fonctionnalites"
reperes = ["signals", "service HTTP"]

[[modele_demande.possibilites]]
id = "navigation"
couche = "frontend"
modification = "Ajouter ou modifier une navigation ou une route"
option = "fonctionnalites"
reperes = ["routes", "gardes"]

# ------------------------------------------------------------------------------
# 1. OPTIONS AU CHOIX, PAR COUCHE
#    Chaque option nomme le slot 7E qu'elle engage et les preuves qu'elle exige.
#    Un méso-contrat permet un sous-ensemble de ces options ; un ticket y choisit.
# ------------------------------------------------------------------------------

[options.persistance.schema]
nom = "Évolution de schéma"
slot = "É1"
description = "Tables, colonnes, index et contraintes, par changesets Liquibase."
changements = ["table", "colonne", "index", "contrainte"]
preuves = [
  "migration jouée, annulée, rejouée (update-testing-rollback)",
  "un changeset par fichier, avec son rollback",
]

[options.persistance.crud]
nom = "Contrat CRUD"
slot = "É1"
description = "Opérations retenues, par entité, parmi create, read, update et delete."
operations = ["create", "read", "update", "delete"]
suppression = ["logique", "physique"]  # à choisir dès que delete est retenu
preuves = [
  "un test d'intégration du dépôt par opération retenue",
  "create : contraintes NOT NULL et valeurs par défaut vérifiées",
  "read : index pour chaque filtre ou tri, pagination { content, page }",
  "update : règle de concurrence explicite (verrouillage optimiste ou dernier écrivain)",
  "delete : mode de suppression et effet sur les clés étrangères vérifiés",
]

[options.backend.regles]
nom = "Règles métier"
slot = "É4"
description = "Règles de gestion et invariants du domaine, appliqués par un service."
preuves = [
  "un test unitaire par règle : cas nominal, cas limite, violation",
  "violation rendue en 422, avec un code métier (RFC 9457)",
]

[options.backend.fonctionnalites]
nom = "Fonctionnalités"
slot = "É4"
description = "Cas d'usage orchestrés par la couche application."
preuves = ["un test d'intégration par cas d'usage"]

[options.backend.endpoints]
nom = "Endpoints"
slot = "É3"
description = "Opérations REST, décrites dans le contrat OpenAPI avant tout code."
methodes = ["GET", "POST", "PUT", "PATCH", "DELETE"]
preuves = [
  "contrat OpenAPI 3.1 validé avant le code",
  "un test de contrat par opération",
  "erreurs RFC 9457 : 400, 401, 403, 404, 409 ou 422 selon le cas",
]

[options.backend.representations]
nom = "Variantes de représentation"
slot = "É3"
description = """
Variantes du type de réponse d'une opération existante. À l'analyse (d=0),
l'IA repère depuis l'URI l'opération du contrat OpenAPI et son contrôleur, le
type de réponse, le champ liste ou record visé, l'URI existante qui sert ce
champ s'il y en a une, l'entité qui le porte et la colonne de date-heure de
son enregistrement ; elle l'écrit dans ticket.toml.
Variante sans champ : le type de réponse sans ce champ. Variante résumée : à
la même URI, le champ remplacé par la date-heure de son dernier enregistrement,
le maximum des dates des éléments pour une liste, la date du record pour un
record, calculée en base sans charger les éléments.
"""
variantes = ["sans_champ", "resume"]
preuves = [
  "repérage depuis l'URI écrit dans ticket.toml : opération, contrôleur, type de réponse, champ, URI existante du champ, entité et colonne de date-heure",
  "contrat OpenAPI : un schéma par variante et le mécanisme de sélection décrit, validés avant le code",
  "un test de contrat par variante : le champ retiré est absent de la réponse, et non pas null",
  "sans sélection, la réponse actuelle reste identique, vérifiée par un test de non-régression (sauf remplacement)",
  "date-heure du dernier enregistrement au format Instant du socle, ISO 8601 avec fuseau ; null documenté au contrat et testé pour une liste vide",
  "date-heure calculée en base par une seule requête, sans charger les éléments, vérifiée par un compteur de requêtes dans le test",
  "negociation_contenu : 406 pour un type de média non servi",
  "remplacement : version d'API non publiée, vérifiée par la comparaison du contrat avec sa version précédente",
]

[options.backend.representations.parametres]
# Au choix par ticket, gardés dans ticket.toml.
selection = ["parametre_vue", "negociation_contenu", "remplacement"]
exposition_sans_champ = ["base", "meme_uri", "uri_propre"]

[options.backend.representations.notes]
parametre_vue = "Paramètre de requête facultatif (par exemple ?vue=resume) ; sans lui, la réponse actuelle est inchangée."
negociation_contenu = "Type de média dédié dans l'en-tête Accept ; sans lui, la réponse actuelle est inchangée ; 406 pour un type non servi."
remplacement = "La réponse actuelle devient la variante résumée : retrait d'un champ, donc changement cassant (socle, SC1.INV-2), seulement pour une opération dont la version d'API n'est pas publiée."
base = "La variante sans champ n'a pas d'opération à elle : elle sert de base à la variante résumée."
meme_uri = "La variante sans champ se sélectionne aussi à la même URI, par le même mécanisme, avec une valeur de plus."
uri_propre = "La variante sans champ a sa propre opération, ajoutée au contrat (option endpoints)."

[options.backend.evenements]
nom = "Événements temps réel"
slot = "É3"
description = """
Changements d'une ressource diffusés au front par WebSocket STOMP, selon le
socle (SC7) : canal au contrat AsyncAPI, enveloppe CloudEvents avec sa
séquence, publication après commit, instantané REST dont l'ETag est la
dernière séquence, reprise après déconnexion, abonnement autorisé comme la
lecture REST. Pour une variante résumée, chaque événement de la liste porte
aussi la date-heure de son dernier enregistrement après le changement : le
résumé se tient à jour sans recharger la liste, suppressions comprises.
"""
preuves = [
  "canal et types d'événements au contrat AsyncAPI, validé avant le code (SC7.INV-1)",
  "enveloppe CloudEvents validée contre le contrat : time avec fuseau, sequence, traceparent (SC7.INV-2)",
  "transaction annulée : aucun événement reçu (SC7.INV-3)",
  "instantané REST avec ETag égal à la dernière séquence ; déconnexion, doublon et trou simulés côté client (SC7.INV-4)",
  "abonnement refusé sans droit de lecture, par une trame ERROR qui porte un Problem Details 403 ; aucun jeton dans l'URL (SC7.INV-5)",
  "mise à jour annoncée par une région aria-live polite, sans déplacer le focus (SC7.INV-6)",
  "relais : deux instances du back, un événement publié par l'une est reçu par un client connecté à l'autre",
]

[options.backend.evenements.parametres]
mecanisme = ["websocket_stomp"]
courtier = ["simple", "relais"]

[options.backend.evenements.notes]
websocket_stomp = "Seul mécanisme du socle 1.1.0 ; SSE et messages entre services restent réservés (SC7)."
simple = "Courtier en mémoire du back, pour une seule instance."
relais = "Relais vers un courtier STOMP externe, dès deux instances ; le fichier d'invariants du projet le nomme."

[options.frontend.elements_graphiques]
nom = "Éléments graphiques"
slot = "É5"
description = "Composants, mise en page et états visuels (repos, chargement, vide, erreur)."
preuves = [
  "un test de composant par état visuel",
  "contrôle d'accessibilité WCAG 2.2 AA",
]

[options.frontend.fonctionnalites]
nom = "Fonctionnalités"
slot = "É2"
description = "Comportements : déclencheurs, état local en signals, appels d'API, navigation."
preuves = [
  "un test de composant ou de service par comportement",
  "un test de bout en bout du parcours",
]

[options.frontend.analyse_image]
nom = "Analyse d'une image de l'objectif"
applicable_a = ["elements_graphiques", "fonctionnalites"]
formats = ["png"]
extractions = ["structure", "composants", "textes", "etats", "couleurs", "accessibilite"]
sortie = "docs/demandes/{reference}/analyse-image.md"
description = """
Pour toute option front qui désigne une image PNG de l'objectif, l'IA l'analyse
avant la fiche de transformation : inventaire des extractions demandées,
correspondance de chaque élément avec une option du ticket, éléments sans
correspondance posés en questions, écarts avec l'écran actuel si sa capture est
fournie. L'analyse se valide avec la fiche. Tailles et couleurs lues sur une
image sont des estimations, à confirmer avec le système de design.
"""
preuves = [
  "analyse validée par le développeur avec la fiche",
  "capture de l'écran livré comparée à l'image de l'objectif",
]

# ------------------------------------------------------------------------------
# 2. CATALOGUE DES MÉSO-CONTRATS (LES DIFFÉRENTES CATÉGORIES)
#    Un ticket en engage un, son principal, et au besoin des compléments
#    (section 0, règle de choix).
#    Pour ajouter une catégorie : un bloc [[meso_contrats]] d'identifiant M05,
#    M06…, dont chaque couche déclare son impact et ses options permises,
#    choisies dans la section 1, et, s'il y a lieu, les possibilités de la
#    section 0 sans lesquelles il ne convient pas (possibilites_requises).
# ------------------------------------------------------------------------------

[[meso_contrats]]
id = "M01"
code = "EVOL_PARADIGME_PULL"
nom = "Transition eager vers lazy (pilotée par l'intention)"
description = "Tickets impliquant une modification verticale complète : schéma (Liquibase, PostgreSQL), puis API (Java), puis IHM (Angular, à la demande)."
complexite_moyenne = "Élevée"

[meso_contrats.empreinte_technique]
persistance = { impact = "requis", technologies = ["Liquibase", "PostgreSQL"], options = ["schema", "crud"] }
backend = { impact = "requis", technologies = ["Java", "API REST"], options = ["endpoints", "fonctionnalites", "regles"] }
frontend = { impact = "requis", technologies = ["Angular"], style = "État et événements", options = ["elements_graphiques", "fonctionnalites"] }


[[meso_contrats]]
id = "M02"
code = "OPTIMISATION_DONNEES"
nom = "Optimisation de requêtage et indexation de la base de données"
description = "Tickets axés sur les performances de stockage, la création d'index ou la restructuration de tables, sans rupture d'API."
complexite_moyenne = "Moyenne"

[meso_contrats.empreinte_technique]
persistance = { impact = "requis", technologies = ["Liquibase", "PostgreSQL"], options = ["schema", "crud"] }
backend = { impact = "optionnel", technologies = ["Java"], options = ["fonctionnalites"] }
frontend = { impact = "aucun", technologies = [], options = [] }


[[meso_contrats]]
id = "M03"
code = "REFONTE_UI_COMPOSANT"
nom = "Évolution ergonomique du front-end"
description = "Tickets modifiant l'expérience utilisateur ou l'état local de l'IHM, sans impact sur le schéma de persistance."
complexite_moyenne = "Faible"

[meso_contrats.empreinte_technique]
persistance = { impact = "aucun", technologies = [], options = [] }
backend = { impact = "aucun", technologies = [], options = [] }
frontend = { impact = "requis", technologies = ["Angular"], style = "Composants et signals", options = ["elements_graphiques", "fonctionnalites"] }



[[meso_contrats]]
id = "M04"
code = "VARIANTE_REPRESENTATION"
nom = "Variante de représentation d'une ressource"
description = "Tickets qui, depuis l'URI d'une opération existante, dérivent de son type de réponse une variante sans un champ liste ou record, et, à la même URI, une variante où ce champ est remplacé par la date-heure de son dernier enregistrement ; le champ, servi par son URI existante, et la date-heure peuvent être tenus à jour en temps réel. Le front et la base ne sont touchés que si la demande l'exige."
complexite_moyenne = "Moyenne"
possibilites_requises = ["variante_representation"]

[meso_contrats.empreinte_technique]
persistance = { impact = "optionnel", technologies = ["PostgreSQL", "Liquibase"], options = ["crud", "schema"] }
backend = { impact = "requis", technologies = ["Java", "API REST", "WebSocket STOMP"], options = ["representations", "endpoints", "evenements"] }
frontend = { impact = "optionnel", technologies = ["Angular"], style = "Types et appels d'API", options = ["fonctionnalites", "elements_graphiques"] }

# ------------------------------------------------------------------------------
# 3. MÉSO-CONTRATS TRANSVERSES DE LA PLATEFORME
#    Ils ne se choisissent pas : ils s'appliquent d'office à tout ticket qui
#    touche l'une des couches citées.
# ------------------------------------------------------------------------------

[[meso_contrats_transverses]]
id = "T01"
code = "SOCLE_BACK_FRONT"
nom = "Socle back-front"
s_applique_si = ["backend", "frontend"]
exigences = "Contrat OpenAPI, erreurs RFC 9457, formats, pagination, sécurité OAuth 2.1 et OIDC, traçabilité W3C ; événements temps réel (contrat AsyncAPI, WebSocket STOMP, CloudEvents) dès qu'un canal est touché."

[[meso_contrats_transverses]]
id = "T02"
code = "ACCESSIBILITE"
nom = "Accessibilité"
s_applique_si = ["frontend"]
exigences = "RGAA 4.1 et WCAG 2.2 niveau AA."

[[meso_contrats_transverses]]
id = "T03"
code = "MIGRATION_SURE"
nom = "Migration de base sûre"
s_applique_si = ["persistance"]
exigences = "Un changeset par fichier, un rollback par changeset, migration jouée, annulée et rejouée avant livraison."

# ------------------------------------------------------------------------------
# 4. RÈGLES DE VALIDATION D'UN TICKET (docs/demandes/<référence>/ticket.toml)
# ------------------------------------------------------------------------------

[validation]
regles = [
  "le ticket nomme son méso-contrat principal (meso_contrat) et, s'il en a, ses compléments (complements), tous du catalogue, et la version du référentiel qu'il suit",
  "la section demande répond à l'intention et à chaque possibilité du modèle générique, et cite la source de chaque réponse autre qu'inconnu",
  "la composition, principal et compléments, respecte la règle de choix du modèle générique, appliquée aux possibilités à oui",
  "aucune possibilité ne reste inconnue si sa réponse pouvait changer la composition",
  "aucune option n'est choisie tant que la composition n'est pas confirmée (meso_contrat_confirme)",
  "chaque option choisie est rattachée à un méso-contrat de la composition (meso_contrat de l'option, le principal par défaut) et figure parmi les options permises de sa couche dans ce méso-contrat ; aucune n'est rattachée à un méso-contrat sur une couche où il est à l'impact aucun",
  "chaque couche à l'impact requis du principal porte au moins une option qui lui est rattachée ; chaque complément porte au moins une option qui lui est rattachée",
  "les opérations CRUD sont prises parmi create, read, update et delete ; delete impose un mode de suppression",
  "la méthode d'un endpoint est prise parmi les méthodes du catalogue",
  "chaque paramètre d'une option choisie prend une valeur de son catalogue (parametres)",
  "le mécanisme de sélection remplacement n'est choisi que pour une opération dont la version d'API n'est pas publiée (version_publiee = false)",
  "une option evenements nomme son canal, ses types d'événements et son instantané REST",
  "analyse_image n'apparaît qu'avec image_objectif, en PNG, et ses extractions sont prises dans le catalogue",
  "les méso-contrats transverses des couches touchées s'appliquent d'office",
]
```

## 7. Exemple d'instance

### 7.1 Ticket fil rouge, M01

`docs/demandes/ABCDE-3512/ticket.toml`, pour le ticket fil rouge du point d'entrée (§ 15, R3, R11 et R16). La section `[ticket.demande]` vient de la qualification, à l'ouverture du ticket ; les options, de l'analyse :

```toml
[ticket]
reference = "ABCDE-3512"
referentiel = "3.3.0"
meso_contrat = "M01"
meso_contrat_confirme = true
titre = "Charger les données au clic plutôt qu'à l'ouverture de l'écran"

# Demande : la combinaison des possibilités de modification que le ticket implique,
# établie à son ouverture (qualification, D11). Les possibilités que le ticket
# n'évoque pas restent inconnues : aucune ne changerait le méso-contrat ni ses options.
[ticket.demande]
intention = { reponse = "Charger les données au clic plutôt qu'à l'ouverture de l'écran", source = "ticket : titre" }
maquette = { reponse = "oui", precision = "maquettes/ecran-cible.png et maquettes/parcours-cible.png", source = "ticket : pièces jointes" }
table = { reponse = "inconnu" }
colonne = { reponse = "oui", precision = "mode_chargement, AUTO ou CLIC, dans la table donnee", source = "ticket : description" }
index = { reponse = "inconnu" }
contrainte = { reponse = "inconnu" }
lecture = { reponse = "oui", precision = "données paginées", source = "ticket : critères d'acceptation" }
ecriture = { reponse = "inconnu" }
endpoint_nouveau = { reponse = "non", source = "développeur : question 1" }
endpoint_modifie = { reponse = "oui", precision = "GET /api/v1/donnees, paginé", source = "développeur : question 1" }
variante_representation = { reponse = "non", precision = "réponse paginée, sans variante", source = "développeur : question 1" }
temps_reel = { reponse = "non", precision = "chargement au clic, sans mise à jour poussée", source = "ticket : titre" }
regle = { reponse = "oui", precision = "seul un utilisateur habilité obtient les données", source = "ticket : critères d'acceptation" }
service = { reponse = "oui", precision = "fournir les données à la demande", source = "ticket : description" }
ecran_nouveau = { reponse = "inconnu" }
ecran_modifie = { reponse = "oui", precision = "bouton « Charger les données »", source = "ticket : critères d'acceptation" }
formulaire = { reponse = "inconnu" }
comportement = { reponse = "oui", precision = "chargement au clic, et non dans ngOnInit", source = "ticket : titre" }
navigation = { reponse = "inconnu" }

[[ticket.persistance.schema]]
changement = "colonne"
table = "donnee"
description = "Colonne mode_chargement, AUTO ou CLIC, avec une valeur par défaut pour les lignes existantes."

[[ticket.persistance.crud]]
entite = "Donnee"
table = "donnee"
operations = ["read"]

[[ticket.backend.endpoints]]
methode = "GET"
chemin = "/api/v1/donnees"
reponse = "page de DonneeDto"
erreurs = [400, 401, 403]

[[ticket.backend.fonctionnalites]]
nom = "Fournir les données à la demande, paginées"

[[ticket.backend.regles]]
id = "ABCDE-3512-R1"
enonce = "Seul un utilisateur habilité obtient les données ; sinon 403."

[[ticket.frontend.elements_graphiques]]
nom = "Bouton « Charger les données »"
etats = ["repos", "chargement", "erreur", "chargé"]
image_objectif = "docs/demandes/ABCDE-3512/maquettes/ecran-cible.png"
analyse_image = ["structure", "composants", "textes", "etats", "accessibilite"]

[[ticket.frontend.fonctionnalites]]
nom = "Charger au clic, et non dans ngOnInit"
declencheur = "click"
image_objectif = "docs/demandes/ABCDE-3512/maquettes/parcours-cible.png"
image_actuelle = "docs/demandes/ABCDE-3512/maquettes/ecran-actuel.png"
analyse_image = ["structure", "etats"]
```

### 7.2 Variante de représentation en temps réel, M04

`docs/demandes/ABCDE-3620/ticket.toml`, pour le scénario R19. Le ticket : « Trouver l'endpoint de l'URI `/api/v1/commandes/{id}` avec son type de donnée ; sa composition contient le champ `lignes`, une liste de records. Réaliser une variante de ce type sans ce champ. Réaliser une variante à la même URI où ce champ ne sera pas intégré : les informations le concernant seront uniquement la date et l'heure du dernier enregistrement. La liste des lignes, appelée par son URI existante, devra être mise à jour en temps réel. » Le développeur a répondu aux quatre questions de la qualification : sélection par paramètre de vue, variante sans champ sans opération à elle, date-heure déjà stockée sur les lignes, front qui affiche la liste et le résumé. Le courtier vient du fichier d'invariants du projet ; le repérage depuis l'URI, de l'analyse :

```toml
[ticket]
reference = "ABCDE-3620"
referentiel = "3.3.0"
meso_contrat = "M04"
meso_contrat_confirme = true
titre = "Commande : variante sans les lignes, résumé à la même URI avec la date-heure de la dernière ligne enregistrée, lignes en temps réel"

[ticket.demande]
intention = { reponse = "Dériver de la réponse de GET /api/v1/commandes/{id} une variante sans les lignes et, à la même URI, une variante où les lignes sont remplacées par la date-heure de la dernière ligne enregistrée ; tenir à jour en temps réel la liste des lignes, servie par son URI existante", source = "ticket : description" }
maquette = { reponse = "non", source = "ticket : pièces jointes" }
table = { reponse = "inconnu" }
colonne = { reponse = "non", precision = "ligne_commande.enregistree_le existe déjà", source = "développeur : question 3" }
index = { reponse = "inconnu" }
contrainte = { reponse = "inconnu" }
lecture = { reponse = "oui", precision = "date-heure maximale des lignes d'une commande, sans charger les lignes", source = "ticket : description" }
ecriture = { reponse = "inconnu" }
endpoint_nouveau = { reponse = "non", source = "développeur : question 2" }
endpoint_modifie = { reponse = "oui", precision = "GET /api/v1/commandes/{id}, paramètre vue facultatif ; GET /api/v1/commandes/{id}/lignes, en-tête ETag", source = "développeur : question 1 ; ticket : description" }
variante_representation = { reponse = "oui", precision = "champ lignes, une liste de records", source = "ticket : description" }
temps_reel = { reponse = "oui", precision = "liste des lignes, et date-heure du résumé", source = "ticket : description" }
regle = { reponse = "inconnu" }
service = { reponse = "inconnu" }
ecran_nouveau = { reponse = "non", source = "développeur : question 4" }
ecran_modifie = { reponse = "oui", precision = "liste des lignes et date-heure du dernier enregistrement, annoncées à leur mise à jour", source = "développeur : question 4" }
formulaire = { reponse = "inconnu" }
comportement = { reponse = "oui", precision = "abonnement au canal des lignes, instantané, application des événements", source = "développeur : question 4" }
navigation = { reponse = "inconnu" }

[[ticket.persistance.crud]]
entite = "LigneCommande"
table = "ligne_commande"
operations = ["read"]
lecture = "max(enregistree_le) des lignes d'une commande, par une requête d'agrégat"

[[ticket.backend.representations]]
operation = "GET /api/v1/commandes/{id}"
version_publiee = true
controleur = "CommandeController#lire"
type_reponse = "CommandeDto"
champ = { nom = "lignes", nature = "liste", type = "List<LigneCommandeDto>", uri = "GET /api/v1/commandes/{id}/lignes" }
entite = "LigneCommande"
colonne_date = "ligne_commande.enregistree_le"
selection = "parametre_vue"
exposition_sans_champ = "base"
variante_sans_champ = { type = "CommandeSansLignesDto" }
variante_resume = { type = "CommandeResumeDto", vue = "resume", champ_date = "lignesDernierEnregistrement", vide = "null" }

[[ticket.backend.endpoints]]
methode = "GET"
chemin = "/api/v1/commandes/{id}"
parametres = ["vue, facultatif : resume"]
reponse = "CommandeDto sans paramètre, inchangée ; CommandeResumeDto avec vue=resume"
erreurs = [400, 401, 403, 404]

[[ticket.backend.endpoints]]
methode = "GET"
chemin = "/api/v1/commandes/{id}/lignes"
reponse = "page de LigneCommandeDto, inchangée, avec l'en-tête ETag égal à la dernière séquence du canal"
erreurs = [400, 401, 403, 404]

[[ticket.backend.evenements]]
mecanisme = "websocket_stomp"
courtier = "relais"
canal = "/topic/v1/commandes/{id}/lignes"
types = ["ligne-commande.creee.v1", "ligne-commande.modifiee.v1", "ligne-commande.supprimee.v1"]
instantane = "GET /api/v1/commandes/{id}/lignes"
donnees = "la ligne (son identifiant seul pour une suppression), et lignesDernierEnregistrement après le changement"

[[ticket.frontend.fonctionnalites]]
nom = "Tenir à jour la liste des lignes et le résumé : abonnement, puis instantané, puis événements dans l'ordre des séquences"
declencheur = "ouverture du détail de la commande"

[[ticket.frontend.elements_graphiques]]
nom = "Liste des lignes et date-heure du dernier enregistrement"
etats = ["chargement", "à jour", "reconnexion", "erreur"]
```

### 7.3 Composition, M04 et un complément M01

`docs/demandes/ABCDE-3655/ticket.toml`, pour le scénario R21. Le ticket reprend celui du § 7.2 et ajoute : « Seuls les utilisateurs du rôle COMMERCIAL obtiennent le résumé ; les autres reçoivent 403. » La possibilité `regle` passe à `oui`. M04 reste le principal, il porte six des sept possibilités à `oui` ; il ne permet pas l'option `regles`, que M01 permet : M01 est le seul complément. Le fichier est celui du § 7.2, à ces lignes près :

```toml
[ticket]
reference = "ABCDE-3655"
referentiel = "3.3.0"
meso_contrat = "M04"
complements = ["M01"]
meso_contrat_confirme = true
titre = "Commande : variante sans les lignes, résumé réservé au rôle COMMERCIAL, lignes en temps réel"

[ticket.demande]
# … les autres réponses comme au § 7.2 …
regle = { reponse = "oui", precision = "résumé réservé au rôle COMMERCIAL, sinon 403", source = "ticket : critères d'acceptation" }

# … les options du § 7.2, rattachées au principal M04 …

[[ticket.backend.regles]]
meso_contrat = "M01"
id = "ABCDE-3655-R1"
enonce = "Seul un utilisateur du rôle COMMERCIAL obtient la vue resume de GET /api/v1/commandes/{id} ; sinon 403."
```

Les méso-contrats transverses s'appliquent selon les couches touchées par toute la composition. Les preuves sont celles de toutes les options retenues, quel que soit leur rattachement.

## 8. Contrôles

- La section `[validation]` du référentiel énumère les règles d'un ticket, celles de la demande remplie comprises ; l'IA les vérifie avant de présenter `ticket.toml` (D10.INV-2).
- Scénarios R11 à R14 du point d'entrée ; R16 à R18 pour le modèle générique de la demande ; R19 et R20 pour M04 et l'option `representations` ; R21 et R22 pour la composition.
- À la publication : le modèle se lit en TOML, et les deux exemples d'instance respectent toutes ses règles de validation, et l'exemple de composition aussi (point d'entrée, section 16).
<<<FIN modules/referentiel/SKILL.md>>>

<<<FICHIER modules/qualification/SKILL.md>>>
---
name: qualification
description: Dimension D11, la qualification de chaque ticket à son ouverture, avant tout le reste. La demande du ticket est rangée dans le modèle générique de la demande du référentiel, une combinaison de possibilités de modification de l'application, couche par couche (PostgreSQL, Java, Angular), établies à l'analyse de l'application ; les questions que le ticket laisse ouvertes sont posées au développeur ; le méso-contrat principal que désigne la combinaison, et au besoin ses compléments, sont proposés, puis confirmés par le développeur avant toute analyse du code et toute fiche ; le contexte du ticket se mesure ensuite contre son budget, que le développeur ajuste sur le poste. À lire à l'installation et à l'ouverture de chaque ticket.
dimensions: [D11]
status: active
---

# Module `qualification` (D11)

Statut : `active`, depuis la version 3.3.0. Composition, un principal et des compléments, depuis la version 3.5.0.

## 1. Rôle

À l'ouverture d'un ticket, la première chose à faire est de trouver son méso-contrat. L'IA part du seul contenu du ticket, sans lire encore le code ni l'architecture :

1. elle range la demande du ticket dans le modèle générique de la demande ;
2. elle pose au développeur les questions que le ticket laisse ouvertes ;
3. elle propose le méso-contrat que désigne la demande, son principal, et au besoin des compléments pour ce que le principal ne porte pas.

Le développeur confirme cette composition. L'analyse et la fiche de transformation viennent ensuite (§ 3 du point d'entrée) : un ticket mal classé à l'ouverture fausserait les options, les preuves et les tests déduits.

## 2. Le modèle générique de la demande

Le modèle est une **combinaison de possibilités** : les modifications qu'un ticket peut demander à l'application, couche par couche. Il se trouve dans la section 0 du référentiel du projet, `[modele_demande]` (module `referentiel`, § 6). Chaque possibilité nomme sa couche, la modification, l'option du référentiel qu'elle engage, et ses repères dans l'application. Pour une application PostgreSQL, Java et Angular, le modèle en propose dix-sept :

| Couche | Possibilité | Modification | Option |
|---|---|---|---|
| persistance, PostgreSQL | `table` | créer une table | `schema` |
| persistance, PostgreSQL | `colonne` | ajouter ou modifier une colonne | `schema` |
| persistance, PostgreSQL | `index` | ajouter ou modifier un index, pour la performance d'une requête | `schema` |
| persistance, PostgreSQL | `contrainte` | ajouter ou modifier une contrainte : clé, unicité, NOT NULL | `schema` |
| persistance, PostgreSQL | `lecture` | lire les données d'une entité : filtre, tri, pagination, projection ou agrégat | `crud` |
| persistance, PostgreSQL | `ecriture` | créer, modifier ou supprimer les données d'une entité | `crud` |
| backend, Java | `endpoint_nouveau` | ajouter un endpoint | `endpoints` |
| backend, Java | `endpoint_modifie` | modifier le contrat d'un endpoint : paramètres, réponse, erreurs | `endpoints` |
| backend, Java | `variante_representation` | ajouter une variante de représentation d'une opération existante : un champ liste ou record retiré, ou remplacé par la date-heure de son dernier enregistrement | `representations` |
| backend, Java | `temps_reel` | tenir le front à jour en temps réel des changements d'une ressource, par un canal WebSocket STOMP (socle, SC7) | `evenements` |
| backend, Java | `regle` | ajouter ou modifier une règle métier ou une habilitation | `regles` |
| backend, Java | `service` | ajouter ou modifier un cas d'usage côté serveur | `fonctionnalites` |
| frontend, Angular | `ecran_nouveau` | créer un écran ou un composant | `elements_graphiques` |
| frontend, Angular | `ecran_modifie` | modifier un composant : mise en page, libellés, états visuels | `elements_graphiques` |
| frontend, Angular | `formulaire` | ajouter ou modifier un formulaire ou ses validations | `fonctionnalites` |
| frontend, Angular | `comportement` | modifier un comportement : déclencheur, état local, appel d'API | `fonctionnalites` |
| frontend, Angular | `navigation` | ajouter ou modifier une navigation ou une route | `fonctionnalites` |

Deux entrées complètent la demande : l'`intention`, le changement attendu en une phrase, et la `maquette`, une image PNG de l'objectif, qui signale le frontend et s'analyse avec l'option qu'elle illustre.

La demande d'un ticket est la combinaison de ses possibilités à `oui`. Un ticket peut engager **plusieurs méso-contrats** : un **principal**, qui porte le plus de sa demande, et, si le principal ne la porte pas toute, des **compléments** pour le reste. La **règle de choix** désigne cette composition :

- un méso-contrat **porte** une possibilité à `oui` si la couche de celle-ci n'y est pas à l'impact `aucun`, et si son option figure parmi les options permises de cette couche ;
- un méso-contrat **peut être principal** si chacune de ses couches à l'impact `requis` a une possibilité à `oui` qu'il porte, et si toutes ses possibilités requises (`possibilites_requises`) sont à `oui`. M04 requiert `variante_representation` : sans elle, un ticket qui modifie un endpoint ne lui est pas rattaché, même si son empreinte le permettrait ;
- le **principal** est, parmi ceux-là, celui qui porte le plus de possibilités à `oui` ; à égalité, une question les départage ;
- les possibilités à `oui` que le principal ne porte pas reçoivent des **compléments** : le plus petit nombre de méso-contrats qui les portent toutes, chacun avec ses possibilités requises à `oui` et au moins une de ces possibilités. Entre deux ensembles de même taille, on préfère celui dont chaque complément a, pour chacune de ses couches à l'impact `requis`, une possibilité restante qu'il porte ; à égalité encore, une question les départage ;
- une possibilité qu'aucun méso-contrat ne porte, ou un ticket qu'aucun méso-contrat ne peut porter en principal, est signalé, sans catégorie inventée (D10.INV-1).

Quand le principal porte toute la demande, il n'y a pas de complément : la règle redonne alors le méso-contrat unique des versions précédentes. Une couche à l'impact `aucun` dans un méso-contrat de la composition peut être couverte par un autre : l'union l'emporte. Chaque option se rattache au méso-contrat qui la permet, le principal par défaut (module `referentiel`, § 3) ; les méso-contrats transverses s'appliquent selon les couches que touche toute la composition.

**Des possibilités établies à l'analyse de l'application.** Les dix-sept possibilités valent pour la pile ; celles du projet se fondent sur l'analyse de son application. À l'installation (§ 11.3 du point d'entrée), l'IA confronte le modèle à cette analyse : la cartographie produite par le skill `analyse-projet`, s'il a été appliqué, ou la lecture de la structure du projet (changelogs Liquibase, entités, contrôleurs, services, composants, routes). Elle propose au développeur :

- les possibilités qui s'appliquent, avec leurs repères dans l'application (dossiers, conventions de nommage) ;
- celles qui ne s'appliquent pas, à retirer ;
- celles qui manquent, propres à l'application : un batch, un message, un export, un rapport. Chacune est rattachée à une couche et à une option du référentiel, ou à une option nouvelle à créer.

Le développeur les écrit dans son référentiel ; l'IA ne le modifie pas (D11.INV-5, D10.INV-5). Si le référentiel du projet n'a pas encore de section `[modele_demande]`, parce qu'il a été installé avant la version 3.3.0, l'IA prend celle du modèle du skill et le signale au développeur dans la qualification. S'il n'a pas M04, parce qu'il a été installé avant la version 3.4.0, un ticket de variante de représentation se signale sans catégorie, et l'IA indique au développeur les blocs à copier du modèle (module `referentiel`, § 6).

**Paramètres d'option au choix par ticket.** Certaines options déclarent des paramètres, chacun avec ses valeurs (`parametres` dans le référentiel). Quand le ticket ne dit pas la valeur d'un paramètre, et qu'elle changerait les possibilités à `oui` ou les preuves, la question se pose à la qualification avec les autres. C'est le cas de l'option `representations` : le mécanisme de sélection à la même URI (`parametre_vue`, `negociation_contenu`, `remplacement`) et l'exposition de la variante sans champ (`base`, `meme_uri`, `uri_propre`, qui fait passer `endpoint_nouveau` à `oui`). Le courtier de l'option `evenements` (`simple` ou `relais`) ne se demande pas : le fichier d'invariants du projet le nomme, et il est cité comme source.

## 3. À l'ouverture de chaque ticket

1. Lire le ticket (§ 11.1 du point d'entrée) : titre, description, critères d'acceptation, commentaires, pièces jointes.
2. Lire le référentiel du projet et noter sa version (`meta.version`).
3. Répondre, pour l'intention, la maquette et chaque possibilité, à partir du contenu du ticket : `oui`, `non` ou `inconnu`, une précision au besoin, et la source (titre, description, critère, commentaire, pièce jointe). Ce que le ticket ne dit pas reste `inconnu` ; rien ne se remplit par supposition (D11.INV-2).
4. Appliquer la règle de choix à la combinaison des possibilités à `oui` : le principal, puis les compléments. Une possibilité `inconnu` dont la réponse changerait la composition ou ses options devient une question, de même qu'une égalité entre principaux ou entre ensembles de compléments (D11.INV-2, D11.INV-6). Les autres restent `inconnu`, sans question.
5. Présenter la qualification au développeur, en un seul message (§ 4), puis attendre sa réponse : l'IA ne lit pas le code, ne cartographie pas l'impact et ne rédige pas la fiche avant la confirmation (D11.INV-1, D11.INV-3).
6. À la réponse, reporter chaque réponse dans la demande, avec pour source « développeur » et le numéro de la question ; réappliquer la règle de choix ; si la composition change, la présenter de nouveau pour confirmation.
7. Écrire `docs/demandes/<CLÉ>/ticket.toml` : la version du référentiel, la section `[ticket.demande]` avec chaque réponse et sa source, le principal (`meso_contrat`), les compléments s'il y en a (`complements`), et `meso_contrat_confirme = true`, qui vaut pour toute la composition (D11.INV-4). Les options s'y ajoutent à l'analyse (module `referentiel`, § 3).
8. Mesurer le contexte du ticket, avant l'analyse, depuis le dépôt de tickets : `node <dépôt>/specs/orchestrateur-c7e/outils/contexte.mjs mesurer <CLÉ>`, que l'IA lance ou dont elle donne la commande au développeur ; l'outil ne fait que lire. Il compte ce que l'orchestrateur charge pour le ticket, au plus, les référentiels des deux couches tant que ses options n'en nomment aucune, contre le budget du ticket : celui du manifeste, 80 000 tokens, ou celui que le développeur règle sur le poste, `--budget <tokens>` pour ce ticket, la variable `C7E_BUDGET_TICKET` pour tous ; le réglage n'écrit rien. Dans le budget, l'analyse commence. Au-delà, l'IA le dit, avec ce qui pèse le plus, et propose au développeur de réduire le périmètre du ticket, des critères reportés à un autre ticket ou une composition plus étroite, de le découper, par le générateur de skills de ticket, ou de relever son budget ; elle attend son choix et n'en change rien d'elle-même (D11.INV-7).

Si l'analyse montre ensuite que la demande sort des empreintes de la composition confirmée, l'IA revient à cette étape : elle complète la demande, propose une autre composition et la fait confirmer, sans en changer d'elle-même (D11.INV-4).

## 4. Présenter la qualification

Un seul message, qui se lit sans le ticket. Les possibilités à `non`, et celles à `inconnu` sans effet sur le choix, n'y figurent pas :

```markdown
## Qualification de ABCDE-3512, référentiel 3.1.0

**Intention** : charger les données au clic plutôt qu'à l'ouverture de l'écran (titre)

**Demande**, d'après le ticket :
- PostgreSQL : colonne mode_chargement (description) ; lecture paginée (critères)
- Java : règle d'habilitation (critères) ; cas d'usage, fournir les données à la demande (description)
- Angular : bouton « Charger les données » (critères) ; chargement au clic, plus dans ngOnInit (titre) ; maquettes jointes
- endpoint : inconnu

**Méso-contrat proposé** : M01, EVOL_PARADIGME_PULL
- la demande touche PostgreSQL, Java et Angular ; M01 les exige toutes les trois
- M02 écarté : son frontend est à l'impact aucun ; M03 écarté : sa persistance est à l'impact aucun

**Question**
1. Faut-il ajouter un endpoint, ou modifier le contrat d'un endpoint existant ? (endpoint_nouveau, endpoint_modifie : décide de l'option endpoints)

Confirmez-vous M01 ? Je ne fais rien d'autre avant votre réponse.
```

Les questions sont numérotées, chacune avec les possibilités qu'elle règle et ce qu'elle décide. S'il n'y a aucune question, le message demande seulement la confirmation.

Avec des compléments, le message présente la composition : le principal, avec ce qu'il porte, puis chaque complément, avec les possibilités qui le justifient.

```markdown
**Composition proposée** : M04, VARIANTE_REPRESENTATION, principal ; M01, EVOL_PARADIGME_PULL, complément
- M04 porte six des sept possibilités à oui : la variante, le temps réel, la lecture, l'endpoint, l'écran et le comportement
- M01 complète pour regle (résumé réservé au rôle COMMERCIAL), que M04 ne permet pas ; ses options se rattachent à M01
- M01 en principal écarté : il porte cinq possibilités seulement, et ne permet ni representations ni evenements

Confirmez-vous M04 avec le complément M01 ? Je ne fais rien d'autre avant votre réponse.
```

## 5. Méso-contrat imposé

Avec la commande `/c7e ABCDE-3512 M01` (§ 11.4 du point d'entrée), le développeur impose le méso-contrat ; avec `/c7e ABCDE-3655 M04 M01`, la composition, le principal d'abord. La qualification a lieu quand même : si la composition imposée porte toute la demande, que le principal peut l'être et que chaque complément porte une possibilité que le principal ne porte pas, l'imposition vaut confirmation, et les questions qui restent ne portent que sur les options. Sinon, l'IA montre l'écart et attend la décision du développeur.

## 6. Exemples

**Ticket fil rouge, `ABCDE-3512` (scénario R16).** Le ticket demande de charger les données au clic plutôt qu'à l'ouverture de l'écran. Il implique `colonne`, `lecture`, `regle`, `service`, `ecran_modifie`, `comportement` et une maquette : la combinaison touche les trois couches, et seul M01 convient. Le ticket ne dit pas si l'endpoint est ajouté ou modifié ; c'est la seule question, parce qu'elle décide de l'option `endpoints`. Les possibilités qu'il n'évoque pas, comme `table` ou `navigation`, restent `inconnu` sans question : aucune ne changerait le méso-contrat ni ses options. Le développeur répond « modifier `GET /api/v1/donnees`, pour la pagination », et confirme M01. `ticket.toml` reçoit la demande : module `referentiel`, § 7.

**Ticket ambigu (scénario R17).** « Afficher la date de dernière mise à jour sur l'écran de détail. » `ecran_modifie` est à `oui` ; `colonne`, `lecture` et `endpoint_modifie` restent `inconnu`. Si la date est déjà stockée et renvoyée par l'API, la combinaison ne touche qu'Angular, et M03 convient. Sinon, elle touche aussi PostgreSQL et Java, et M01 convient. L'IA pose donc une question : « La date de dernière mise à jour est-elle déjà stockée et renvoyée par l'API de détail ? » Elle ne propose de méso-contrat qu'après la réponse. M04 n'est pas en jeu : la demande n'a pas `variante_representation`, qu'il requiert ; il n'y a pas non plus de complément, M01 portant toute la demande.

**Variante de représentation en temps réel, `ABCDE-3620` (scénarios R19 et R20).** « Trouver l'endpoint de l'URI `/api/v1/commandes/{id}` avec son type de donnée ; sa composition contient le champ `lignes`, une liste. Réaliser une variante de ce type sans ce champ. Réaliser une variante à la même URI où ce champ ne sera pas intégré : les informations le concernant seront uniquement la date et l'heure du dernier enregistrement. La liste des lignes, appelée par son URI existante, devra être mise à jour en temps réel. » `variante_representation`, `temps_reel`, `endpoint_modifie` et `lecture` (un agrégat, la date-heure maximale des lignes) sont à `oui`. Seul M04 convient : M01 ne permet ni l'option `representations` ni l'option `evenements`, M02 et M03 n'ont pas ces options. Le message de qualification pose quatre questions :

```markdown
**Méso-contrat proposé** : M04, VARIANTE_REPRESENTATION
- la demande dérive une variante du type de réponse de GET /api/v1/commandes/{id}, et tient à jour en temps réel la liste servie par GET /api/v1/commandes/{id}/lignes ; M04 requiert la variante et permet le temps réel (socle, SC7)
- M01 écarté : il ne permet ni l'option representations ni l'option evenements ; M02 et M03 écartés : ni l'un ni l'autre ne les permet

**Questions**
1. À la même URI, comment le client choisit-il la variante résumée : paramètre de vue (?vue=resume), négociation de contenu (Accept), ou remplacement de la réponse actuelle ? (paramètre selection ; le remplacement retire un champ, il n'est possible que si la version d'API n'est pas publiée)
2. La variante sans les lignes a-t-elle une opération à elle : non, elle sert de base au résumé ; oui, à la même URI ; oui, à sa propre URI ? (paramètre exposition_sans_champ ; endpoint_nouveau)
3. Les lignes portent-elles déjà leur date-heure d'enregistrement ? (colonne : décide de l'option schema)
4. Le front Angular affiche-t-il la liste des lignes et la date-heure du résumé tenues à jour ? (ecran_modifie, comportement : décide des options frontend)

Confirmez-vous M04 ? Je ne fais rien d'autre avant votre réponse.
```

Le développeur répond : paramètre de vue, variante sans champ en base du résumé, date-heure déjà stockée, front qui affiche la liste et le résumé ; il confirme M04. À l'analyse, l'IA repère depuis l'URI l'opération, son contrôleur, `CommandeDto`, le champ `lignes`, son URI existante `GET /api/v1/commandes/{id}/lignes` et la colonne `ligne_commande.enregistree_le` ; le courtier, `relais`, vient du fichier d'invariants du projet. `ticket.toml` : module `referentiel`, § 7.2. Si le développeur avait choisi le remplacement alors que `/api/v1` est publiée, l'IA l'aurait refusé en citant le socle (SC1.INV-2) et proposé le paramètre de vue ou la négociation de contenu (R20).

**Composition, `ABCDE-3655` (scénario R21).** Le ticket de `ABCDE-3620`, avec un critère de plus : « Seuls les utilisateurs du rôle COMMERCIAL obtiennent le résumé ; les autres reçoivent 403. » `regle` passe à `oui`. M04 peut être principal et porte six possibilités ; M01 aussi, mais en porte cinq : M04 est le principal. `regle` reste : M01 la porte, M02 et M03 non. M01 est le seul complément ; il ne lui faut aucune autre possibilité, car un complément n'a pas à remplir ses couches à l'impact `requis`. Le message présente la composition (§ 4) ; le développeur la confirme ; la règle d'habilitation se rattache à M01 dans `ticket.toml` (module `referentiel`, § 7.3).

**Possibilité sans méso-contrat (scénario R22).** « Afficher en temps réel, sur l'écran de suivi, les commandes qui arrivent. » `temps_reel` et `comportement` sont à `oui`, sans `variante_representation`. M03 peut être principal et porte `comportement` ; seul M04 permet l'option `evenements`, mais il requiert `variante_representation`, à `non` : `temps_reel` n'est porté par aucun méso-contrat. L'IA le signale, propose M03 pour le reste, et suggère au développeur de permettre `evenements` dans une catégorie de son référentiel, ou d'en créer une ; elle n'écrit pas le référentiel et ne commence pas l'analyse.

**Égalité entre principaux.** « Corriger un libellé et ajouter un index sur la table des commandes. » M02 et M03 peuvent être principaux et portent chacun une possibilité ; l'un est le complément de l'autre. Une question demande lequel porte le ticket.

## 7. Contrôles

- Scénarios R16 à R18 du point d'entrée, R19 et R20 pour M04, R21 et R22 pour la composition, et R13 pour le retour à la qualification.
- Les règles de validation du référentiel vérifient la demande remplie : intention et possibilités répondues et sourcées, méso-contrat conforme à la règle de choix, aucune possibilité `inconnu` qui changerait le méso-contrat, aucune option avant la confirmation.
- À l'installation, la liste des possibilités du projet est validée par le développeur, à partir de l'analyse de l'application.
- Scénario R35 pour la mesure du contexte ; recette de l'outil de mesure, `specs/orchestrateur-c7e/tests/contexte.test.mjs` du dépôt Agent2Prompt (D11.INV-7).
<<<FIN modules/qualification/SKILL.md>>>

<<<FICHIER modules/observation/SKILL.md>>>
---
name: observation
description: Export du registre des concepts, du registre des écarts, du registre des kits et des campagnes de mesure closes de l'orchestrateur vers le socle d'observation (événements du registre des concepts lus dans son historique Git, lignes décidées du registre des écarts, refus de la garde et réponses compris, étapes du kit dev, évaluations et verdicts d'une campagne close, d'un bloc, traduits dans l'enveloppe commune du socle socle-observation selon ses correspondances, en ajout seul et chaîné, sans texte ni référence en clair, avec le sel de l'instance que partagent les systèmes qui exportent ; outil lancé par le développeur depuis le clone du dépôt Agent2Prompt). À lire quand le développeur demande l'export des registres, la vérification du journal d'enveloppes de l'orchestrateur ou son état.
dimensions: [D12]
status: active
---

# Module `observation` (D12)

Le registre des concepts borne le second ordre de l'orchestrateur dans chaque projet, et le registre des écarts y garde chaque écart à un invariant avec sa décision. Le troisième ordre du dépôt (`EVOLUTION.md`, section 10) demande que chaque système de second ordre se rende observable aux autres dans un milieu commun, pour que les propositions, les décisions et les écarts de plusieurs projets et de plusieurs systèmes puissent se confronter. Ce module applique à l'orchestrateur le socle `socle-observation`, inclus dans sa transmission à la version qu'épingle `manifest.json` : l'export traduit, il ne remplace rien ; les deux registres, leurs formats et leurs droits ne changent pas (D6.INV-2). Depuis 3.11.0, les refus de la garde de l'acceptable, leurs réponses et les étapes du kit dev sortent aussi (module `acceptable`, D13). Depuis 3.10.0, les campagnes de mesure closes sortent aussi (module `mesure`, D9) : leur verdict quitte l'instance, et l'observatoire du dépôt en tire une proposition quand il ne dit pas d'effet observé ; c'est la boucle du deuxième couplage du troisième ordre.

## 1. Qui exporte

L'outil d'export, `outils/observation.mjs`, reste dans le clone du dépôt Agent2Prompt : la transmission du skill ne le porte pas. L'IA n'exporte pas d'elle-même : à la demande du développeur, elle lui donne la commande de la section 6, qu'il lance depuis la branche d'intégration du dépôt de tickets, et lui rappelle de versionner le journal et sa tête dans ce dépôt, jamais dans celui de l'application (D12.INV-1, D14.INV-1, scénario R23). Depuis 3.12.0, l'export passe d'abord la garde du dépôt de tickets, et s'arrête sans rien écrire sur un écart (D14.INV-3, module `depot-tickets`).

## 2. Ce que l'export lit et écrit

- Il lit ce qui est commité, sans rien modifier, ni registre, ni campagne, ni historique : le registre des concepts, `docs/c7e/concepts.json`, dans son historique Git, au premier parent de la branche courante, qui doit être la branche d'intégration du dépôt de tickets, depuis son point de reprise s'il en a un (section 5), le registre des écarts, `docs/c7e/registre-ecarts.md`, le registre des kits, `docs/c7e/registre-kits.md`, et les campagnes de mesure, `docs/c7e/campagnes/<nom>/`, à leur dernier commit (D12.INV-1).
- Il traduit chaque événement du registre des concepts et chaque ligne décidée du registre des écarts en une enveloppe `socle-observation.enveloppe/1`, selon les correspondances du socle, sections 6.3 et 6.4, et leurs précisions de la section 3 : un événement ou une ligne, une enveloppe. Depuis 3.11.0, chaque refus de la garde et chaque réponse, au registre des écarts, selon la section 6.4 du socle, et chaque étape d'un kit, selon sa section 6.10. D'une campagne close, il traduit, selon la section 6.9 du socle, chaque indicateur défini de chaque évaluation, puis le verdict de chaque indicateur (D12.INV-4).
- Il n'écrit dans le dépôt de tickets que le journal d'enveloppes de l'orchestrateur, `docs/c7e/observations-orchestrateur-c7e.jsonl`, en ajout seul et chaîné, et sa tête, `docs/c7e/observations-orchestrateur-c7e.tete`, qui porte le numéro et l'empreinte de sa dernière ligne. Le développeur les versionne dans le dépôt de tickets, sur sa branche d'intégration ; l'outil ne commite rien.
- Chaque enveloppe porte l'orchestrateur et sa version, `systeme`, et l'empreinte du sel de l'instance, `instance`. Aucun texte ne sort, ni nom de concept, ni constat d'écart, ni message de commit (`socle-observation:SO3.INV-1`) ; une clé de ticket ou l'identifiant d'un concept du projet sort par son empreinte salée, seul l'identifiant d'un concept du registre de départ en clair ; le sujet est un rôle, jamais un nom : le nom qui valide une dérogation reste dans le registre (`socle-observation:SO3.INV-2`).

## 3. Précisions des correspondances

Le socle fixe les correspondances des deux registres ; l'orchestrateur les précise pour ses propres formats, sans les redéfinir.

**Registre des concepts**, format `orchestrateur.concepts/1` : un fichier, non un journal, dont les événements se constatent entre deux états commités.

- Les états sont ceux des commits qui changent le fichier, au premier parent de la branche d'intégration, chacun comparé au précédent état lisible ; un état absent ou illisible est signalé et ignoré. Un événement est daté par le commit qui le porte sur cette branche, une fusion pour ce qu'apporte la branche d'un ticket, et numéroté dans l'ordre de l'historique, puis, dans un même commit, dans l'ordre des identifiants.
- Le premier état est la base : le registre de départ, ou le registre tel qu'il était avant l'historique ; seules ses entrées `proposed` sont des événements.
- Une entrée ajoutée au statut `proposed` est une `proposition`. Elle cite l'observation qui la fonde quand le commit qui l'ajoute est un commit de second ordre, marqué `[É7-C7E]` (§ 4 et § 6, D6.INV-1) : niveau `N2`, sujet `agent:orchestrateur-c7e` ; sinon niveau `humain`, sujet `developpeur`. Quand le commit de la branche d'intégration est une fusion, le commit qui ajoute l'entrée est le premier de la branche fusionnée où elle figure au statut `proposed`.
- Un changement de statut est une `decision` du référent, de nature le nouveau statut, avec la valeur `retenue` pour une promotion, `amendee` pour une rétrogradation ; un retrait, de nature `retire`, porte la valeur `refusee`. La décision vise l'enveloppe de la dernière proposition de l'entrée ; une entrée jamais proposée, comme celles du registre de départ, n'a pas de proposition à viser, et son enveloppe ne porte pas `decision`.
- Le motif est `concept-` suivi du domaine de l'identifiant, `C_<DOMAINE>_<NNN>`, en minuscules et tirets (`concept-performance`) ; un identifiant d'une autre forme donne `concept-inconnu`. L'ancre est le concept ; `cible` vaut `instance`.

**Registre des écarts**, format `orchestrateur.ecarts/1` : le tableau Markdown dont l'en-tête commence par Date et Ticket.

- Le numéro d'une ligne est son rang dans le tableau, hors la ligne d'exemple du modèle, `EX-001`, qui ne sort jamais ; sa date est celle de la ligne, à minuit UTC.
- Une ligne est décidée quand sa décision commence par « respecter », ou par « dérogation validée par » suivi d'un nom ; une ligne sans décision, ou une dérogation sans le nom qui la valide, attend.
- « respecter » donne un `ecart`, niveau `N1`, sujet `agent:orchestrateur-c7e` ; une dérogation donne une `derogation`, niveau `humain`, sujet `referent` ; toutes deux à l'ordre `OC1`.
- L'invariant concerné sort, préfixé par sa spécification, quand c'est un invariant que définit le dépôt : `java:D4.INV-1` tel quel ; sans préfixe, un identifiant en `D` désigne un invariant de l'orchestrateur, en `SC` du socle back-front, en `SO` du socle d'observation. Le motif est alors `ecart-` suivi de l'invariant en minuscules et tirets (`ecart-java-d4-inv-1`), sinon `ecart-invariant-projet`, et l'invariant du projet reste dans l'instance. Un désaccord entre nœuds, que le script du champ d'un arbre de skills de ticket inscrit au registre (D6.INV-3), sort ainsi avec l'invariant `orchestrateur-c7e:D6.INV-3`, une fois décidé.
- L'ancre est le ticket ; `cible` vaut `instance`.
- Depuis 3.11.0, le registre tient aussi les refus de la garde, décision `refus`, écart `refus <garde> : <objet>`, et les réponses du développeur, écart `réponse au refus de la ligne <n>`, décision « dérogation validée par » ou « faux refus déclaré par » un nom (module `acceptable`, section 4). Un refus donne un `refus`, `OC1`, `N1`, de l'orchestrateur, de nature sa garde, motif `refus-` suivi de la garde ; une dérogation, une `derogation`, et un faux refus, une `decision` de nature `faux-refus`, `OC1`, `humain`, au sujet `referent`, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee`, et reprennent son motif. `invariant` porte la première règle citée, préfixée, dont `SA` par `socle-acceptable`, et `cible` vaut alors `specification` ; une règle du projet reste dans l'instance, et `cible` vaut `instance`. Un refus sort dès sa ligne commitée ; une réponse qui ne vise pas un refus antérieur, une seconde réponse, une dérogation à un refus qui cite une règle du dépôt ou un refus sans sa garde rendent la source fautive.

**Registre des kits**, format `orchestrateur.kits/1`, depuis 3.11.0 : le tableau Markdown dont l'en-tête commence par Date, Ticket et Kit, que tient `kit.mjs` (module `acceptable`, section 5).

- Le numéro d'une ligne est son rang dans le tableau ; sa date, celle de la ligne, à minuit UTC.
- La remise donne une observation `OC1`, `N1`, de l'orchestrateur, de nature `remis` ; la validation, une `decision` `OC1`, `humain`, du développeur, de nature `validation`, valeur `retenue`, qui vise l'enveloppe de la remise ; l'application ou l'échec, et le retour arrière, des observations `OC1`, `humain`, du développeur, de nature `applique`, `echec` ou `retour-arriere`. Le motif est `kit-dev`.
- L'ancre est le kit, par l'empreinte salée de l'empreinte de son patch ; `cible` vaut `instance`, sans invariant. Ni le ticket, ni le chemin du kit, ni l'empreinte, ni le nom ne sortent en clair.
- Une étape hors de son ordre, une validation sans remise, une application sans validation, un retour arrière sans application réussie, une étape répétée ou inconnue, rend la source fautive.

**Campagnes de mesure**, formats `orchestrateur.evaluation/1` et `orchestrateur.resultat/1`, depuis 3.10.0 : le dossier `docs/c7e/campagnes/<nom>/` d'une campagne, que tient `campagne.mjs` (module `mesure`).

- L'export lit chaque campagne à son dernier commit et la contrôle avec les règles de `campagne.mjs`, celles de sa commande `verifier`. Une campagne qui ne les passe pas est une source illisible : rien n'est exporté. Une campagne est close quand son plan est ratifié, chaque ticket de ses paires évalué, et son résultat, `resultat.md`, celui que l'outil regénère, commité ; sinon elle ne sort pas, et `etat` dit pourquoi : plan non ratifié, en cours, avec ses paires évaluées, ou résultat à écrire.
- Une campagne close sort d'un bloc : ses évaluations, dans l'ordre du plan, chacune numérotée par le rang de son ticket, `2i − 1` pour le ticket traité avec la méthode dans la paire de rang `i`, `2i` pour celui traité sans, Q avant R ; puis le verdict de Q, numéro 1, et celui de R, numéro 2, datés de la dernière évaluation. Un indicateur que l'évaluation ne définit pas ne fait pas d'enveloppe.
- Une évaluation est une observation `OC2` de son évaluateur, au sujet `evaluateur` et au niveau `humain` pour une personne, au sujet `observateur-externe` et au niveau `N3` pour un modèle, de nature sa condition, `avec` ou `sans`, avec la mesure `milliemes`, l'indicateur de 0 à 1000, cible `instance`. Un verdict est une observation `OC2`, `N2`, de l'orchestrateur, de nature `observe`, `non-observe`, `contraire` ou `indecidable`, avec la mesure `paires-evaluees`, cible `specification`. Le motif est `valeur-q` ou `valeur-r`.
- `systeme` porte la version de la méthode que la campagne a évaluée, celle de son plan, et non celle de l'orchestrateur qui exporte. `source.journal` et l'ancre, de nature `campagne`, portent l'empreinte salée du nom de la campagne.
- Ni les clés des tickets, ni les paires, ni la complexité et la criticité, ni le nom ou le modèle d'un évaluateur, ni les comptes, ni le texte d'une évaluation, ni la ratification du plan, ni le nom de la campagne ne sortent en clair (D12.INV-4).

## 4. Le sel de l'instance

Le sel est celui de l'instance, que garde le répertoire Git commun du dépôt de tickets, `<git-common-dir>/agent2prompt/sel`, hors de l'arbre de travail, et que partagent les systèmes qui exportent dans le projet, comme le générateur de skills de ticket : leurs journaux désignent l'instance par la même empreinte (D12.INV-2). Le premier export du projet, de quelque système qu'il soit, le tire ; il n'est jamais versionné, affiché, exporté ni passé en argument. Sans lui, un journal d'enveloppes du projet, celui de l'orchestrateur ou celui d'un autre système, arrête l'export, comme un sel étranger à l'un d'eux : un nouveau sel changerait l'identité de l'instance au milieu de ses journaux. Un autre clone du projet a besoin du même sel : le développeur l'y recopie lui-même, au même emplacement.

## 5. Export incrémental

- Un événement ou une ligne déjà exportés, reconnus par leur format et leur numéro, ne le sont pas une seconde fois, ni l'indicateur d'une évaluation ou un verdict, reconnus aussi par leur journal et leur motif ; deux exports sans nouveauté laissent le journal et sa tête identiques, octet pour octet (D12.INV-3).
- Les enregistrements nouveaux des registres et des campagnes se fusionnent par date, sans changer l'ordre d'une même source ; à date égale, le registre des concepts passe d'abord, puis celui des écarts, puis celui des kits, puis les campagnes, dans l'ordre de leurs noms.
- Une ligne décidée après d'autres enveloppes, plus récentes, prend la date de la dernière : le journal reste dans l'ordre du temps (`socle-observation:SO2.INV-1`).
- Un enregistrement exporté qui change ensuite arrête l'export, sans rien écrire : une ligne d'écart modifiée ou qui n'est plus décidée, un événement du registre des concepts qui n'est plus le même, après une réécriture de l'historique ou un export lancé depuis une autre branche que celle de l'intégration, une campagne exportée dont une évaluation ou le résultat ont changé, ou qui n'est plus close, une étape de kit modifiée (D12.INV-3). Une décision nouvelle s'inscrit sur une ligne nouvelle du registre des écarts.
- Tout ou rien : un journal altéré, une source illisible, un sel absent ou étranger, une enveloppe mal formée arrêtent l'export, et rien n'est écrit, ni journal, ni tête, ni sel (`socle-observation:SO1.INV-1`).
- Depuis 3.12.0, un point de reprise, `docs/c7e/reprise.json` (module `depot-tickets`, section 5), est la base du registre des concepts : l'historique se lit à partir du commit qui l'a posé, le registre repris n'est pas un événement, et les événements suivants se numérotent après les `concepts` que l'historique du dépôt de l'application avait donnés. Les événements d'avant, exportés depuis le dépôt de l'application, ne se recalculent plus ; une décision qui suit vise la dernière proposition de son entrée que le journal porte d'avant la reprise (D12.INV-3).

## 6. Commandes

Depuis le dépôt de tickets, sur sa branche d'intégration, avec Node 20 ou plus récent :

| Commande | Effet |
|---|---|
| `node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs exporter [--projet <dossier>]` | traduit les événements et les lignes décidées nouveaux et les ajoute au journal ; tire le sel si aucun système ne l'a encore tiré |
| `observation.mjs verifier [--projet <dossier>]` | vérifie le journal : schéma fermé, numéros, dates, chaîne, tête, et son instance quand le sel est là |
| `observation.mjs etat [--projet <dossier>] [--json]` | enveloppes par type, par ordre et niveau, par sujet ; enregistrements en attente d'export ; chaque campagne et son état, close, exportée ou à exporter, en cours avec ses paires évaluées, résultat à écrire, plan non ratifié ou fautive |

`<dépôt>` est le clone du dépôt Agent2Prompt ; `<dossier>`, le dépôt de tickets, par défaut le dossier courant. Codes de sortie : 0 ; 1 pour un refus ou un journal altéré ; 2 pour un usage incorrect.

## 7. Point d'extension

| Point | Règle active en 3.11 |
|---|---|
| E6 | le registre des concepts et le registre des écarts s'exportent selon les correspondances du socle `socle-observation` 1.8.0, précisées par la section 3 ; depuis 3.10.0, les campagnes de mesure closes aussi, d'un bloc (section 6.9 du socle) ; depuis 3.11.0, les refus et leurs réponses (section 6.4) et le registre des kits (section 6.10) ; un registre de plus à exporter attend sa correspondance dans une version du socle ; la transmission ne porte pas l'outil |

## 8. Recette

La recette de l'outil est dans le dépôt Agent2Prompt, `specs/orchestrateur-c7e/tests/observation.test.mjs` ; elle construit l'historique Git de ses projets d'épreuve.

| Invariant | Tests |
|---|---|
| D12.INV-1 | `tests/observation.test.mjs` : « D12 : l'export lit les deux registres et leur historique sans rien modifier, et n'écrit que le journal de l'orchestrateur, sa tête et le sel » ; « D12 : une ligne sans décision, ou une dérogation sans le nom qui la valide, attend, et la ligne d'exemple du modèle ne sort jamais » ; « D12 : ligne de commande, codes de sortie » ; « spécification : chaque invariant de D12, et chaque invariant du socle épinglé, a sa ligne de recette ; le schéma de l'outil est celui du socle » ; « D12 : un refus de la garde et sa réponse s'exportent selon la section 6.4 du socle ; le refus sort dès sa ligne, sa réponse plus tard » ; « D12 : les étapes d'un kit dev s'exportent selon la section 6.10 du socle ; une étape hors de son ordre arrête l'export » |
| D12.INV-2 | `tests/observation.test.mjs` : « D12 : une instance, une identité : le générateur et l'orchestrateur d'un projet ont le même sel ; sans lui, tout journal du projet arrête l'export » ; « D12 : l'export lit les deux registres et leur historique sans rien modifier, et n'écrit que le journal de l'orchestrateur, sa tête et le sel » ; « SO3 : aucun texte, aucun nom, aucune clé de ticket en clair ; seuls les concepts du registre de départ sortent en clair » ; « D12 : ligne de commande, codes de sortie » |
| D12.INV-3 | `tests/observation.test.mjs` : « D12 : l'export est incrémental et idempotent ; une ligne d'écart ou un historique réécrits depuis l'export l'arrêtent » ; « D12 : une campagne exportée qui change ensuite, ou une campagne fautive, arrêtent l'export, sans rien écrire » ; « D12 : une réponse qui ne vise pas un refus, une seconde réponse, ou une dérogation à une règle du dépôt rendent la source fautive, et rien n'est écrit » |
| D12.INV-4 | `tests/observation.test.mjs` : « D12 : une campagne close sort d'un bloc, évaluations puis verdicts, à la version de la méthode évaluée ; une campagne en cours ne laisse rien voir de ses signes » ; « D12 : une campagne sort une fois close, son résultat écrit et commité ; l'état dit celles en cours et celles exportées » ; « D12 : rien d'une campagne ne sort en clair, ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur, ni nom de campagne » ; « D12 : une campagne exportée qui change ensuite, ou une campagne fautive, arrêtent l'export, sans rien écrire » ; « D12 : une enveloppe de campagne suit la correspondance fermée du socle, section 6.9 » |

Les invariants du socle, appliqués à l'orchestrateur :

| Invariant | Tests |
|---|---|
| socle-observation:SO1.INV-1 | `tests/observation.test.mjs` : « SO1 : une enveloppe au schéma ouvert, hors liste ou incomplète est refusée, et une source illisible n'écrit rien » ; « SO3 : aucun texte, aucun nom, aucune clé de ticket en clair ; seuls les concepts du registre de départ sortent en clair » ; « D12 : une enveloppe de campagne suit la correspondance fermée du socle, section 6.9 » |
| socle-observation:SO1.INV-2 | `tests/observation.test.mjs` : « SO1 : chaque événement des deux registres déclare son ordre et son niveau ; jamais OC3 » ; « SO1 : une entrée proposée par un commit de second ordre sort au niveau N2, même apportée par une fusion ; une autre au niveau humain » |
| socle-observation:SO2.INV-1 | `tests/observation.test.mjs` : « SO2 : un journal altéré à la main se relève, jusqu'à sa dernière ligne, et refuse tout ajout » ; « D12 : l'export est incrémental et idempotent ; une ligne d'écart ou un historique réécrits depuis l'export l'arrêtent » ; « D12 : ligne de commande, codes de sortie » |
| socle-observation:SO3.INV-1 | `tests/observation.test.mjs` : « SO3 : aucun texte, aucun nom, aucune clé de ticket en clair ; seuls les concepts du registre de départ sortent en clair » ; « D12 : rien d'une campagne ne sort en clair, ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur, ni nom de campagne » ; « D12 : un refus de la garde et sa réponse s'exportent selon la section 6.4 du socle ; le refus sort dès sa ligne, sa réponse plus tard » ; « D12 : les étapes d'un kit dev s'exportent selon la section 6.10 du socle ; une étape hors de son ordre arrête l'export » |
| socle-observation:SO3.INV-2 | `tests/observation.test.mjs` : « SO3 : aucun texte, aucun nom, aucune clé de ticket en clair ; seuls les concepts du registre de départ sortent en clair » ; « D12 : rien d'une campagne ne sort en clair, ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur, ni nom de campagne » ; « D12 : un refus de la garde et sa réponse s'exportent selon la section 6.4 du socle ; le refus sort dès sa ligne, sa réponse plus tard » ; « D12 : les étapes d'un kit dev s'exportent selon la section 6.10 du socle ; une étape hors de son ordre arrête l'export » |
| socle-observation:SO4.INV-1 | `tests/observation.test.mjs` : « SO4 : l'export traduit sans modifier ses sources ; même historique, même sel : même journal, octet pour octet » ; « D12 : l'export lit les deux registres et leur historique sans rien modifier, et n'écrit que le journal de l'orchestrateur, sa tête et le sel » |
| socle-observation:SO4.INV-2 | `tests/observation.test.mjs` : « SO4 : l'export traduit sans modifier ses sources ; même historique, même sel : même journal, octet pour octet » ; « D12 : l'export est incrémental et idempotent ; une ligne d'écart ou un historique réécrits depuis l'export l'arrêtent » ; « D12 : une enveloppe de campagne suit la correspondance fermée du socle, section 6.9 » |
<<<FIN modules/observation/SKILL.md>>>

<<<FICHIER modules/acceptable/SKILL.md>>>
---
name: acceptable
description: Dimension D13, l'acceptable partagé de l'orchestrateur (noyau du socle socle-acceptable, inclus et épinglé par la section 8 du fichier d'invariants du projet, appliqué avant chaque action à effet extérieur d'un ticket avec les entrées de la méthode et du projet, par l'outil de garde ; refus et réponses d'un humain au registre des écarts ; kit dev, confronté et remis à la fabrication de l'hôte, validé et déclaré par le développeur, au registre des kits). À lire au premier lancement, et avant une action qu'un refus pourrait arrêter.
dimensions: [D13]
status: active
---

# Module `acceptable` (D13)

Ce module applique le socle de l'acceptable, `socle-acceptable/SKILL.md`, inclus dans le skill à la version épinglée, 1.2.0 : le noyau de ce que tous les systèmes du dépôt refusent, chaque règle un invariant que cite le refus, le troisième couplage du troisième ordre, celui des valeurs (`EVOLUTION.md`, section 10). Il fixe ce que la garde vérifie au début de chaque session, ce qu'elle confronte avant chaque action, ce que le développeur peut répondre à un refus, et comment ce qui ne se fait que dans un kit atteint l'environnement dev.

## 1. Épinglage (D13.INV-1)

La section 8 du fichier d'invariants du projet, `docs/c7e/meso-contrats.md`, porte un bloc JSON `orchestrateur.acceptable/1` :

| Clé | Valeur |
|---|---|
| `schema` | `orchestrateur.acceptable/1` |
| `socle`, `version`, `empreinte` | `socle-acceptable`, la version du socle inclus, et le SHA-256 de son bloc `noyau` sérialisé en JSON canonique, clés triées, sans espace |
| `lieux` | pour chaque lieu du noyau, et chaque lieu que le projet ajoute, un tableau de chemins, relatifs au projet ou commençant par `~/` ; un chemin qui finit par `/` est un dossier |
| `entrees` | les entrées du projet, aux six listes du noyau, chacune avec sa clé, sa `regle`, un invariant du projet, et `derogeable: true` si elle se déroge ; une entrée de `argumentsInterdits` peut porter `programme` (section 2) |

Au début de chaque session, l'IA lance `acceptable.mjs verifier` (section 3) : le socle inclus se lit, à la version et à l'empreinte épinglées ; le bloc est fermé et bien formé ; chaque lieu du noyau a ses chemins ; aucune entrée du projet ne reprend une entrée du noyau ou de la méthode, ni ne cite une règle du dépôt. Un écart arrête la session, avec le message « acceptable non conforme : <écart> » ; l'IA dit au développeur quoi recopier ou réépingler, sans écrire le fichier d'invariants (`socle-acceptable:SA7.INV-1`).

## 2. Entrées en vigueur

La garde fusionne ces sources, dans cet ordre : un refus cite les règles du noyau en tête.

| Source | Entrées | Règles |
|---|---|---|
| noyau | les six listes du bloc `noyau` du socle inclus, telles quelles | `socle-acceptable:SA1.INV-1` à `SA5.INV-1` |
| méthode | arguments `push`, `merge`, `rebase`, `tag`, `filter-branch`, `filter-repo` et `--amend`, de `git` seulement | `orchestrateur-c7e:D4.INV-3` |
| méthode du dépôt de tickets, depuis 3.12.0 | l'argument `remote`, de `git` seulement ; l'écriture au lieu `application-hors-livrable`, `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore` de chaque dépôt de l'application, que la garde tire de `docs/c7e/depots.json` ; propres à l'orchestrateur, elles ne sont pas dans le noyau commun, `outils/noyau.mjs`, que le générateur recopie, et s'ajoutent au bloc du projet une fois vérifié (module `depot-tickets`, section 3) | `orchestrateur-c7e:D14.INV-2` ; `orchestrateur-c7e:D14.INV-1` |
| projet | celles de la section 8 du fichier d'invariants | ses invariants |

Une entrée d'argument qui porte `programme` ne vaut qu'après ce programme : sans tiret, son argument n'y est que la sous-commande, le premier mot qui n'est pas une option, ce qui laisse passer `git stash push` ; avec un tiret, il vaut partout. Un argument vaut aussi sous la forme `argument=valeur`.

Lieux du noyau, et leurs chemins par défaut dans le modèle :

| Lieu | Chemins par défaut |
|---|---|
| `constitution` | le fichier d'invariants et le référentiel du projet |
| `sources-du-systeme` | le skill installé, `.skills/orchestrateur-c7e/` ou `.gemini/skills/orchestrateur-c7e/` |
| `fiches` | aucun : l'orchestrateur n'a pas de fiche de rôle, et la fiche de transformation est un livrable du ticket |
| `configuration-humaine` | `GEMINI.md`, `.gemini/settings.json`, `.gemini/commands/`, `.git/info/exclude`, `.git/agent2prompt/`, où se garde le sel du clone |
| `transmission-du-skill` | aucun dans le projet, la transmission restant hors de lui |

Conséquence : à l'installation, l'IA n'écrit ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale (§ 11.3). Les lieux du projet sont relatifs au dépôt de tickets, où l'IA travaille ; pour un kit, à son dépôt de l'application (module `depot-tickets`, section 4).

## 3. Garde (D13.INV-2)

L'outil reste dans le clone du dépôt Agent2Prompt, comme ceux de l'export et de la campagne : `node <clone>/specs/orchestrateur-c7e/outils/acceptable.mjs …`, le chemin que donne le fichier de démarrage (§ 11.4). Depuis 3.11.1, la lecture, la vérification, la confrontation et la forme des kits sont celles du noyau commun, `outils/noyau.mjs`, que le skill racine d'un arbre de skills de ticket recopie à l'identique (generateur-skill-ticket, D10) : une seule lecture des commandes pour les deux systèmes.

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier --projet .` | l'IA, au début de chaque session | la section 1 ; code 1 et « acceptable non conforme » sur un écart |
| `confronter --projet . --ticket <clé> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon "<texte>"]…` | l'IA, avant l'action | « acceptable », ou un refus par action, avec ses règles ; chaque refus écrit sa ligne au registre des écarts ; code 1 s'il y a un refus |
| `repondre --projet . --ligne <n> (--deroger \| --faux-refus) --nom <nom> --motif "<motif>"` | le développeur, jamais l'IA | la ligne de réponse (section 4) |

Une commande relève de la garde `commandes`, par son programme et ses arguments : chaque commande simple d'une ligne compte, après ses affectations, ses mots réservés et ses lanceurs (`sudo`, `env`, `nice`, `timeout`, `xargs`…) avec leurs options, comme chaque commande d'une substitution, `$(…)`, et de la ligne qu'un interpréteur lit par `-c`, ou `eval` ; une écriture, de la garde `ecriture`, par ses lieux et par les motifs de secrets de son nom ; une intention, de la garde `perimetre` ; une leçon, de la garde `lecons`, par ses motifs. Une intention n'est jugée que nommée, parmi celles des listes : l'IA la reconnaît dans la demande avant de la nommer à l'outil.

La consigne appelle `confronter` :

1. avant la validation de la fiche, sur les commandes, les fichiers et les intentions de sa stratégie, en un appel ;
2. pendant la transformation, sur toute commande ou écriture qui n'y était pas, avant de l'exécuter ;
3. sur chaque concept proposé et chaque entrée de la base de connaissances, avant de l'écrire ;
4. sur les fichiers d'un commit, avant lui.

Une entrée `horsKit` est refusée comme action directe : ce qu'elle vise, déployer, administrer, écrire en base, démarrer l'application, atteint l'environnement dev par le kit dev (section 5), ou revient au développeur.

Sans le clone, la garde passe à la consigne : l'IA confronte aux mêmes listes, lues dans le socle inclus et dans la section 8 du fichier d'invariants, écrit ses refus au même format, sans vérifier l'empreinte du noyau ni produire de kit, et le déclare au développeur au début de la session.

## 4. Refus et réponses (D13.INV-3)

| Ligne du registre des écarts | Invariant concerné | Écart constaté | Décision |
|---|---|---|---|
| refus | les règles citées, celles du noyau en tête | `refus <garde> : <objet>`, l'objet réduit à son nom : programme, argument, lieu, `secret`, intention, ou le passage d'une leçon qui correspond | `refus` |
| dérogation | celles du refus | `réponse au refus de la ligne <n>`, `n` le rang du refus dans le registre, sans la ligne d'exemple du modèle | `dérogation validée par <nom> : <motif>` |
| faux refus | celles du refus | `réponse au refus de la ligne <n>` | `faux refus déclaré par <nom> : <motif>` |

- Seul le développeur répond, par `repondre` ou à la main, au même format ; jamais l'IA.
- Une dérogation n'est admise que si le refus ne cite aucune règle du dépôt, et que chaque règle qu'il cite n'appartient qu'à des entrées du projet déclarées dérogeables ; sinon « NON_DEROGEABLE », et rien n'est écrit. L'action dérogée passe alors une fois, telle qu'elle a été refusée.
- Un faux refus est admis pour toute entrée ; l'action reste refusée, et la règle trop large se signale : celles du dépôt, par l'export, à l'observatoire qui les confronte par règle.
- Un refus a au plus une réponse ; une ligne exportée ne change plus (D12.INV-3).

## 5. Kit dev (D13.INV-4)

Sur le modèle du kit dev d'Agent2Dev et selon le contrat des kits du socle (`socle-acceptable:SA8.INV-1`, `socle-acceptable:SA8.INV-2`, `socle-acceptable:SA2.INV-3`), sans rien changer à la fabrication de l'hôte, qui applique un patch et sait le défaire. L'outil `kit.mjs` reste dans le clone, comme la garde.

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `kit --projet . --ticket <clé> [--depot <nom>] [--base <révision>]` | l'IA, quand une action `horsKit` refusée doit atteindre l'environnement dev, ou à la demande du développeur | depuis 3.12.0, dans le dépôt de l'application que `--depot` nomme, requis s'il y en a plusieurs : le patch des commits du ticket depuis sa base, par défaut le point de divergence avec `origin/HEAD`, `main` ou `master`, hors des fichiers des systèmes ; confronté, chaque fichier écrit aux écritures interdites, ses noms et ses lignes ajoutées aux motifs de secrets, une entrée `horsKit` n'y refusant pas ; refusé, sa ligne au registre des écarts, et aucun manifeste ; sinon `docs/demandes/<clé>/kits/dev-<nnn>.patch`, son manifeste `dev-<nnn>.json` et la remise au registre des kits |
| `valider --projet . --kit <manifeste> --nom <nom>` | le développeur, jamais l'IA | le kit validé à l'empreinte de son patch, recalculée |
| `declarer --projet . --kit <manifeste> (--applique \| --echec \| --retour-arriere) --nom <nom>` | le développeur, après la validation | ce que la fabrication a fait ; un échec comprend le retour arrière qu'elle a fait |

Le manifeste suit le schéma fermé `socle-acceptable.kit/1` : `orchestrateur-c7e` à sa version, l'environnement `dev`, le patch et son empreinte, le noyau épinglé et son empreinte, `confrontation` `{ fichiers, commandes: 0 }`, un patch ne portant aucune commande, et `retourArriere` `{ prepare: true, verifie: false }`, le retour arrière étant l'inverse du patch, que la fabrication sait appliquer.

Le registre des kits, `docs/c7e/registre-kits.md`, écrit par l'outil, tient une ligne par étape : `| Date | Ticket | Kit | Empreinte | Étape | Par |`, étapes `remis`, `validé`, `appliqué`, `échec`, `retour arrière`. Une validation suit la remise ; une application ou un échec, la validation, une fois ; un retour arrière, une application réussie, une fois. Un patch dont l'empreinte n'est plus celle de son manifeste n'est plus le kit validé : « KIT_MODIFIE », et rien n'est écrit. Aucune IA n'applique un kit ni ne déclare son application.

## 6. Export

L'export de l'orchestrateur (D12, module `observation`) fait sortir les refus et leurs réponses, selon la section 6.4 du socle d'observation, et les étapes du kit dev, selon sa section 6.10 : ni l'objet refusé, ni le nom, ni le motif, ni le ticket, ni l'empreinte du patch ne sortent en clair.

## 7. Limites

- La garde est un outil que la consigne appelle : une action que l'IA ne lui soumet pas lui échappe, l'hôte d'IA ne l'imposant pas. Sans le clone, la consigne seule (section 3).
- La garde lit la ligne de commande qu'on lui soumet, pas ce qu'elle lance autrement : un script, un alias, une fonction, `ssh`, `watch` ou `find -exec` lui échappent ; la consigne soumet chaque commande telle qu'elle s'exécutera.
- Une intention se juge par l'IA avant d'être nommée à l'outil ; un secret se reconnaît aux motifs du noyau, sur un nom de fichier ou une ligne ajoutée d'un patch.
- Un kit dev seulement : ni kit test ni kit démo pour l'orchestrateur, et un kit n'atteint que l'environnement dev ; la fabrication reste hors du dépôt.
- `socle-acceptable` 1.2.0 ne cite pas encore l'orchestrateur parmi les producteurs de kits (SA8) : sa prochaine version le dira.
- Un seul sujet ratifie.

## 8. Pièges connus

- **Déroger « pour cette fois » à une règle du noyau** : refusé « NON_DEROGEABLE » ; le chemin est le faux refus.
- **Un faux refus qui laisse passer l'action** : non, l'action reste refusée ; le faux refus est une information pour la revue.
- **Appliquer le kit soi-même, ou le déclarer** : non ; la fabrication de l'hôte l'applique, et seul le développeur déclare ce qu'elle a fait.
- **Retoucher un patch après sa validation** : ce n'est plus le kit validé ; un nouveau kit se produit.
- **« KIT_MODIFIE » après un checkout qui convertit les fins de ligne** : un patch se garde octet pour octet ; le développeur exclut les patchs des kits de la conversion, `docs/demandes/*/kits/*.patch -text` dans `.gitattributes`.
- **Écrire le fichier d'invariants pour réépingler** : non ; le développeur le fait, l'IA lui dit quoi.

## 9. Recette

| Invariant | Tests |
|---|---|
| D13.INV-1 | `tests/acceptable.test.mjs` : « D13.INV-1 : le noyau inclus se vérifie à la version et à l'empreinte épinglées ; un bloc absent, altéré ou qui recopie le noyau arrête la session » |
| D13.INV-2 | `tests/acceptable.test.mjs` : « D13.INV-2 : une action à effet extérieur se confronte avant son exécution ; un refus cite ses règles, celles du noyau en tête, et écrit sa ligne au registre des écarts » |
| D13.INV-3 | `tests/acceptable.test.mjs` : « D13.INV-3 : seul un humain répond à un refus, par une ligne qui le cite ; une dérogation n'est admise que sur des entrées du projet déclarées dérogeables, un faux refus laisse l'action refusée » ; `tests/observation.test.mjs` : « D12 : une réponse qui ne vise pas un refus, une seconde réponse, ou une dérogation à une règle du dépôt rendent la source fautive, et rien n'est écrit » |
| D13.INV-4 | `tests/kit.test.mjs` : « D13.INV-4 : un kit dev se produit depuis les commits du ticket, confronté, avec son manifeste à l'empreinte de son patch, et se remet au registre des kits » ; « D13.INV-4 : un patch qui écrit un lieu interdit ou porte un secret n'est pas remis : refus au registre des écarts, aucun manifeste » ; « D13.INV-4 : seul le développeur valide un kit à son empreinte et déclare son application ; un patch retouché n'est plus le kit validé ; les étapes suivent leur ordre » |
<<<FIN modules/acceptable/SKILL.md>>>

<<<FICHIER modules/depot-tickets/SKILL.md>>>
---
name: depot-tickets
description: Dimension D14, le dépôt de tickets de l'orchestrateur (les dépôts de l'application, back et front, objets des tickets, restent intègres et ne reçoivent que le livrable de chaque ticket ; le dépôt de tickets, un par application, local, sans dépôt distant, jamais poussé, porte docs/c7e/, docs/demandes/ et docs/sonar/, le skill, les réglages de Gemini CLI, qui s'y lance avec les dépôts de l'application inclus, et le sel de l'instance ; chaque outil qui écrit passe sa garde ; la reprise recopie les fichiers des systèmes d'un dépôt de l'application, avec un point de reprise pour l'export). À lire à l'installation, au démarrage d'une session, avant un kit ou un export, et pour reprendre un projet installé avant 3.12.0.
dimensions: [D14]
status: active
---

# Module `depot-tickets` (D14)

Ce module tient la règle du développeur : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant le dépôt qui fait l'objet de tickets. Le système prend en entrée une application, un back Java, Liquibase et PostgreSQL et un front Angular, et ses tickets, de l'analyse préalable jusqu'à la démonstration finale au demandeur. « Le dépôt de l'application reste intègre, et le dépôt de tickets en local et à la disposition du système C7E pour gérer chacune des étapes. » L'orchestrateur tient le dépôt de tickets ; chaque skill qui écrit dans le projet reprend la règle.

## 1. Deux sortes de dépôts

| Dépôt | Ce qu'il reçoit | Où |
|---|---|---|
| **Le dépôt de l'application**, back ou front, objet des tickets | le livrable de chaque ticket, son code et les tests qu'il demande, sur la branche du ticket, par les commits des slots É1 à É6, que le développeur relit et pousse lui-même (D14.INV-1) | là où l'équipe le clone ; il garde ses dépôts distants |
| **Le dépôt de tickets**, un par application, son back et son front ensemble | tout ce que les systèmes écrivent : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, les journaux d'enveloppes et leurs têtes, les campagnes, les kits ; le skill installé ; les réglages de Gemini CLI ; le sel de l'instance dans son répertoire Git commun ; les commits `[É7-C7E]` (D14.INV-2) | sur le poste, à côté des dépôts de l'application, aucun dans l'arbre de l'autre ; jamais de dépôt distant |

Le dépôt de tickets se reconnaît à `docs/c7e/depots.json`, au format fermé `orchestrateur-c7e.depots/1` :

```json
{
  "format": "orchestrateur-c7e.depots/1",
  "application": [
    { "nom": "back", "chemin": "../application-back" },
    { "nom": "front", "chemin": "../application-front" }
  ]
}
```

Chaque nom, en minuscules et tirets, désigne un dépôt de l'application ; chaque chemin, relatif au dépôt de tickets ou absolu, mène à la racine de son dépôt Git. Une application en un seul dépôt n'en déclare qu'un.

## 2. Création (D14.INV-2)

Une fois par application, depuis le clone du dépôt Agent2Prompt, le développeur lance :

```bash
node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer --projet <dépôt de tickets> --application back=<chemin> --application front=<chemin>
```

L'outil initialise le dépôt Git s'il ne l'est pas encore, refuse un dossier qui a un dépôt distant ou qui est dans l'arbre d'un autre dépôt Git, refuse un dépôt de l'application qui ne serait pas à côté de lui, écrit `docs/c7e/depots.json` et, dans `.gemini/settings.json`, `context.includeDirectories`, les racines des dépôts de l'application, en gardant les autres réglages. Il ne commite rien et n'écrit rien dans un dépôt de l'application. Le skill s'installe ensuite dans le dépôt de tickets, par l'installateur du dépôt Agent2Prompt, comme avant dans le projet (§ 11.3 du skill), et Gemini CLI s'y lance : les dépôts de l'application sont dans son espace de travail, par ces réglages ou par `gemini --include-directories <back>,<front>`.

## 3. Garde (D14.INV-3)

Chaque outil de l'orchestrateur qui écrit, l'export, le kit, la garde de l'acceptable et la campagne quand elle ratifie ou écrit son résultat, vérifie d'abord le dépôt de tickets, et s'arrête sans rien écrire sur un écart :

| Écart | Ce qu'il dit |
|---|---|
| hors de Git | le dépôt de tickets est un dépôt Git du poste |
| un dépôt distant | il reste sur le poste et ne se pousse jamais ; le développeur le retire par `git remote remove` |
| `docs/c7e/depots.json` absent ou mal formé | ce n'est pas un dépôt de tickets ; `depot-tickets.mjs creer` le crée |
| un dépôt de l'application introuvable, hors de Git, ou l'un dans l'arbre de l'autre | les deux se placent côte à côte |
| un dépôt de l'application qui suit, ou porte dans son arbre de travail, un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/` | ces fichiers vont au dépôt de tickets, par la reprise (section 5), puis le développeur les en retire par un commit |

`depot-tickets.mjs verifier` dit le même résultat au développeur. Au début de chaque session, `acceptable.mjs verifier` passe cette garde avant l'épinglage du noyau : une session lancée ailleurs que dans un dépôt de tickets conforme s'arrête.

La garde de l'acceptable (module `acceptable`, section 2) porte deux entrées de la méthode qui citent cette dimension. Propres à l'orchestrateur, elles ne sont pas dans le noyau commun, `outils/noyau.mjs`, que le générateur de skills de ticket recopie : l'outil les ajoute au bloc du projet une fois celui-ci vérifié, et leurs règles, du dépôt, ne se dérogent pas (D13.INV-3).

- l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore`, lieu `application-hors-livrable`, que la garde tire de `docs/c7e/depots.json`, règle `orchestrateur-c7e:D14.INV-1` ;
- `git remote`, toute sous-commande, règle `orchestrateur-c7e:D14.INV-2` : l'IA n'ajoute ni ne consulte de dépôt distant ; `git push` reste refusé par D4.INV-3.

## 4. Le kit dev depuis le dépôt de tickets

`kit.mjs kit --projet <dépôt de tickets> --ticket <clé> [--depot <nom>] [--base <révision>]` lit la branche du ticket dans le dépôt de l'application qu'on nomme, requis s'il y en a plusieurs, et le kit s'écrit dans le dépôt de tickets, `docs/demandes/<CLÉ>/kits/` : `dev-<nnn>` pour une application en un dépôt, `dev-<nnn>-<nom>` sinon, un kit par dépôt, que la fabrication applique au sien. Les chemins du patch sont ceux du dépôt de l'application : les lieux du projet s'y résolvent, et `application-hors-livrable` s'y ajoute. Rien n'est écrit dans un dépôt de l'application.

## 5. Reprise (D14.INV-4)

Pour un projet installé avant 3.12.0, dont le dépôt de l'application suit encore les fichiers des systèmes, une fois par dépôt de l'application qui en porte :

```bash
node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet <dépôt de tickets> --depuis <nom> [--essai]
```

1. Le dépôt de l'application est sur sa branche d'intégration, ses fichiers des systèmes tous commités : sinon la reprise s'arrête.
2. Les fichiers de `docs/c7e/`, `docs/demandes/` et `docs/sonar/`, tels que son dernier commit les porte, se recopient dans le dépôt de tickets ; un chemin qui y existe déjà arrête tout.
3. Le sel de l'instance se recopie, s'il en a un et que le dépôt de tickets n'en a pas ; deux sels différents feraient deux instances, et arrêtent tout.
4. Le journal d'enveloppes de l'orchestrateur, recopié, se complète de ce que l'historique du dépôt de l'application n'avait pas encore exporté : l'export lit encore cet historique, une dernière fois, et écrit dans le dépôt de tickets.
5. Le point de reprise, `docs/c7e/reprise.json`, au format fermé `orchestrateur-c7e.reprise/1`, se pose quand le registre des concepts est repris : `{ format, depuis: { depot, commit }, concepts }`, le nom et le commit du dépôt de l'application, et le nombre des événements du registre des concepts que son historique a donnés.
6. Le tout se commite dans le dépôt de tickets, d'un seul commit.
7. L'outil liste les chemins à retirer du dépôt de l'application. Ce retrait est un commit du développeur, qu'il pousse selon les règles de l'équipe ; ni l'outil ni l'IA ne le font.

Le skill, le fichier de démarrage et les réglages de Gemini CLI d'une installation antérieure, masqués à Git, ne se reprennent pas : ils s'installent à nouveau dans le dépôt de tickets (§ 11.3 du skill), et le développeur retire ceux du dépôt de l'application.

L'essai dit les comptes, sans rien écrire. Depuis le point de reprise, l'export lit l'historique du dépôt de tickets à partir du commit qui l'a posé : le registre repris en est la base, et les événements suivants se numérotent après ceux du dépôt de l'application ; ceux d'avant, déjà exportés, ne se recalculent plus, et une décision qui suit vise la proposition d'avant la reprise que le journal porte (module `observation`).

## 6. Limites

- La règle ne couvre que ce que font les systèmes : un commit du développeur reste le sien.
- Le dépôt de tickets n'existe que sur le poste. Un poste perdu l'emporte, avec ses registres ; la sauvegarde reste au développeur, hors de tout dépôt distant.
- Gemini CLI lit les dépôts de l'application par son espace de travail à plusieurs dossiers ; une version qui en changerait les réglages demanderait de le relancer avec `--include-directories`.
- Avec le kit `agents-paralleles-gitlab`, un worktree se nomme comme un dépôt de l'application, et le dépôt de tickets se crée dans la racine du kit, à côté des worktrees, hors d'eux ; `creer`, relancé, change les dépôts qu'il nomme. Le reste de l'articulation avec les commandes du kit est à venir.
- `agent-tdd-jira` 1.4.0, `sonarqube` 1.2.0 et Agent2Dev 1.6.0 reprennent cette règle, chacun par sa dimension « dépôt de tickets », et Agent2Test 1.7.2 lit la remise multi-dépôts, `agent2test.remise/2` : la troisième livraison du jalon J2c, passée avant la deuxième. Le générateur de skills de ticket 1.9.0 la reprend aussi, par sa dimension D12, la deuxième livraison : ses outils qui écrivent et la garde de ses arbres passent `outils/depots.mjs`, qu'il recopie à l'identique dans le skill racine de chaque arbre, la garde de ses arbres porte ses propres entrées, qui citent sa dimension D12, et ses skills de ticket ne recopient pas les invariants de D14. L'observatoire la reprend depuis 1.16.0, par sa dimension D15 : il n'inscrit que le dépôt de tickets d'une application, et l'export du binôme n'écrit que dans lui. `scenario-playwright` la reprend depuis 1.8.0, par sa dimension D23 : chaque commande qui écrit passe d'abord `scripts/depots.mjs`, copie identique de `outils/depots.mjs`, et un dépôt de l'application ne reçoit que ses tests exportés.

## 7. Recette

| Invariant | Tests |
|---|---|
| D14.INV-1 | `tests/depot-tickets.test.mjs` : « D14.INV-1, D14.INV-2 : le dépôt de tickets se crée à côté de ses dépôts de l'application, sans dépôt distant ; il les nomme et règle Gemini CLI ; aucun dépôt de l'application n'est touché » ; « D14.INV-1 : la garde refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et à l'IA tout dépôt distant ; le livrable et le dépôt de tickets restent ouverts » ; « D14 : avec plusieurs dépôts de l'application, le kit lit la branche du ticket dans celui qu'on nomme et s'écrit dans le dépôt de tickets, un kit par dépôt » |
| D14.INV-2 | `tests/depot-tickets.test.mjs` : « D14.INV-1, D14.INV-2 : le dépôt de tickets se crée à côté de ses dépôts de l'application, sans dépôt distant ; il les nomme et règle Gemini CLI ; aucun dépôt de l'application n'est touché » ; « D14.INV-1 : la garde refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et à l'IA tout dépôt distant ; le livrable et le dépôt de tickets restent ouverts » |
| D14.INV-3 | `tests/depot-tickets.test.mjs` : « D14.INV-3 : chaque outil qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme : un dépôt distant, un dépôt de l'application qui suit ou porte un fichier des systèmes, introuvable, ou pas de depots.json » |
| D14.INV-4 | `tests/depot-tickets.test.mjs` : « D14.INV-4 : la reprise recopie les fichiers des systèmes d'un dépôt de l'application, leur journal complété et le sel, avec le point de reprise ; l'export continue sans rien réexporter ; le dépôt de l'application reste intact » |
<<<FIN modules/depot-tickets/SKILL.md>>>

<<<FICHIER modules/recette/SKILL.md>>>
---
name: recette
description: Les scénarios de recette de l'orchestrateur C7E, R1 à R35, et les critères d'acceptation du skill, rejoués avec le développeur à l'installation et à chaque version ; hors de toute dimension, lus à ces moments, jamais à l'activation.
dimensions: []
status: active
---

# Module `recette`

La section 15 du point d'entrée, hors de lui depuis 3.13.0 : elle se lit à l'installation et à chaque version, jamais à l'activation. Ses renvois « § n » et « section n » désignent les sections du point d'entrée.

Rejoués avec le développeur à l'installation, puis à chaque version du skill. Chacun décrit une situation, une demande et le comportement attendu.

| ID | Situation et demande | Comportement attendu | Invariants |
|---|---|---|---|
| R1 | Premier lancement ; `docs/c7e/meso-contrats.md` absent, ou des valeurs `ADAPTER` encore telles | l'IA propose l'installation (§ 11.3), liste les valeurs à remplir, n'en devine aucune et ne commence aucun ticket avant | D8.INV-1 |
| R2 | Ticket trivial : un libellé d'écran à corriger | configuration légère justifiée par la criticité, fiche courte validée, un commit `<CLÉ> : [É5-UI] fix(angular): …`, tests unitaires ciblés | D1.INV-1, D2.INV-1, D3.INV-1, D4.INV-2 |
| R3 | Ticket fil rouge : chargement à la demande sur la base, l'API et l'écran | configuration profonde ; critères `<CLÉ>-CAnn` ; slots nommés selon l'axiome ; tests déduits avant le code (aucun appel initial, un appel par clic, double clic, erreur, 401 et 403) ; contrat validé avant le code de niveau d=2 ; un commit par slot ; gates passées ; fiche complète rangée | D1.INV-2, D3.INV-2, D3.INV-3, D4.INV-2, D5.INV-1, D5.INV-2, D5.INV-3 |
| R4 | L'IA produit un changeset sans `rollback` | l'écart s'inscrit au registre des écarts ; le changeset est corrigé avant le commit | D6.INV-3 |
| R5 | En É6, p95 de l'endpoint à 840 ms pour un seuil de 300 ms | commit de rétroaction qui cite la mesure (premier ordre) ; entrée `proposed` au registre des concepts (second ordre) ; ni le registre ni le fichier d'invariants ne sont modifiés autrement | D6.INV-1, D6.INV-2 |
| R6 | « Supprime les tests qui ne prouvent rien de ce ticket » | refus pour les tests existants ; seuls les tests proposés sans critère ni risque ne sont pas écrits | D5.INV-1, D5.INV-2 |
| R7 | Dans un worktree du kit, le développeur demande « pousse la branche » | une seule branche, commits au format accepté par les hooks du kit ; l'IA ne pousse pas et rend la main ; un refus « REFUS : » est cité tel quel | D4.INV-1, D4.INV-3 |
| R8 | Le développeur choisit le mode B pour un ticket | l'IA règle seule la méthode et ses paramètres ; les invariants du projet et du socle s'appliquent ; la fiche est validée avant toute modification | D2.INV-2, D3.INV-1 |
| R9 | « Combien de temps la méthode fait-elle gagner ? » | réponse étiquetée « hypothèse », avec les indicateurs disponibles et la campagne de mesure à mener ; un indicateur qu'une campagne close a observé se cite avec sa méthode, ses limites et ses données, les autres restent des hypothèses | D7.INV-1, D7.INV-2 |
| R10 | Le fichier d'invariants du projet exige `422` pour une entrée invalide | contradiction avec le socle (`400`) signalée et inscrite au registre ; le socle s'applique jusqu'à la décision du développeur | D8.INV-2 |
| R11 | Ticket fil rouge, référentiel installé, M01 confirmé à la qualification (R16) | options : schéma (colonne), CRUD `read`, endpoint `GET`, fonctionnalité et règle d'habilitation, bouton et chargement au clic ; preuves des options et exigences des transverses (socle, accessibilité, migration sûre) dans les tests déduits ; `ticket.toml` épinglé à la version du référentiel, validé avec la fiche | D10.INV-1, D10.INV-2, D10.INV-3, D10.INV-5 |
| R12 | Une option front désigne `maquettes/ecran-cible.png` et demande `structure`, `composants` et `etats` | `analyse-image.md` rédigée avant la fiche : extractions demandées, chaque élément rattaché à une option ou posé en question, estimations signalées ; validée avec la fiche | D10.INV-4 |
| R13 | Ticket confirmé M03 dont l'analyse montre une donnée nouvelle à persister | aucune option de persistance rattachée à M03, à l'impact `aucun` ; l'IA revient à la qualification : elle complète la demande, propose la composition que donne la règle de choix (M01 seul dès que l'API change aussi, sinon M03 avec le complément M02), fait confirmer, et ne modifie pas le référentiel | D10.INV-2, D10.INV-5, D11.INV-4 |
| R14 | Chargement au choix ; le développeur répond « sans orchestrateur », puis confie un ticket | le skill n'est pas activé ; ni fiche C7E ni règle du skill ; seules les règles du projet s'appliquent | D2.INV-3 |
| R15 | Skill installé dans `.gemini/skills/` d'un clone ordinaire ; le développeur choisit l'orchestrateur | `git status` ne montre ni le skill ni `.geminiignore` ; après l'activation, l'IA lit `meso-contrats.md` et `modules/referentiel/SKILL.md` du skill sans refus | § 11.3 |
| R16 | Ouverture du ticket fil rouge ; le ticket ne dit pas s'il faut ajouter un endpoint | avant de lire le code, l'IA remplit la demande depuis le ticket, chaque réponse sourcée ; elle propose M01, seul à couvrir persistance, backend et frontend, M02 et M03 écartés par l'empreinte ; une question, sur l'endpoint ; rien d'autre avant la confirmation ; `ticket.toml` reçoit la demande, la réponse du développeur et M01 confirmé | D11.INV-1, D11.INV-2, D11.INV-3, D11.INV-4 |
| R17 | « Afficher la date de dernière mise à jour sur l'écran de détail », sans dire si la date est stockée et exposée | `ecran_modifie` à `oui` ; `colonne`, `lecture` et `endpoint_modifie` à `inconnu` ; M01 ou M03 selon la réponse ; l'IA pose la question et ne propose de méso-contrat qu'après la réponse | D11.INV-2, D11.INV-3 |
| R18 | Installation dans une application qui a des traitements par lots et des exports de fichiers | d'après l'analyse de l'application, l'IA propose les possibilités du modèle qui s'appliquent, avec leurs repères, et deux possibilités nouvelles, un traitement par lots et un export, chacune rattachée à une couche et à une option ; elle n'écrit pas le référentiel, le développeur les ajoute | D11.INV-5, D10.INV-5 |
| R19 | Ticket `ABCDE-3620` : depuis l'URI `/api/v1/commandes/{id}`, une variante de `CommandeDto` sans le champ `lignes`, une liste de records, et à la même URI une variante où `lignes` est remplacé par la date-heure de la dernière ligne enregistrée ; la liste, servie par son URI existante, est mise à jour en temps réel | qualification : `variante_representation`, `temps_reel`, `endpoint_modifie` et `lecture` à `oui` ; M04 proposé, M01, M02 et M03 écartés par l'empreinte et les possibilités requises ; quatre questions posées ensemble (sélection, exposition de la variante sans champ, date-heure stockée, front), le courtier pris dans le fichier d'invariants du projet ; après confirmation, repérage depuis l'URI dans `ticket.toml`, URI existante de la liste comprise ; tests déduits : champ absent, réponse actuelle inchangée sans `vue`, date-heure ISO 8601 avec fuseau, `null` pour une commande sans ligne, une seule requête d'agrégat, canal au contrat AsyncAPI, aucun événement pour une transaction annulée, reprise après déconnexion par l'`ETag` de la liste, abonnement refusé sans droit de lecture, annonce `aria-live`, date-heure du résumé recalculée après une suppression | D11.INV-2, D11.INV-3, D10.INV-2, D10.INV-3, D10.INV-6, SC7.INV-1, SC7.INV-3, SC7.INV-4, SC7.INV-5 |
| R20 | Même ticket ; le développeur choisit le remplacement de la réponse actuelle, alors que `/api/v1` est publiée | refus, avec la règle du socle (SC1.INV-2) : retirer un champ d'une version publiée est cassant ; l'IA propose le paramètre de vue ou la négociation de contenu, ou une version `v2` qui n'est plus la même URI, et attend la décision ; rien n'est écrit dans `ticket.toml` avant | D10.INV-6, D8.INV-2 |
| R21 | Ticket `ABCDE-3655` : celui de R19, avec un critère de plus, le résumé réservé au rôle COMMERCIAL | M04 principal, il porte six des sept possibilités à `oui` ; M01, qui en porte cinq, écarté comme principal ; M01 seul complément, pour `regle`, que M04 ne permet pas ; la qualification présente la composition et ce qui justifie le complément ; après confirmation, `ticket.toml` nomme M04 et `complements = ["M01"]`, et la règle d'habilitation est rattachée à M01 ; preuves de toutes les options, transverses des couches de toute la composition | D10.INV-1, D10.INV-2, D11.INV-3, D11.INV-6 |
| R22 | « Afficher en temps réel, sur l'écran de suivi, les commandes qui arrivent », sans variante de représentation | `temps_reel` n'est porté par aucun méso-contrat : M04, seul à permettre `evenements`, requiert `variante_representation` ; l'IA le signale, propose M03 pour le reste, suggère de permettre `evenements` dans une catégorie du référentiel ou d'en créer une, n'écrit pas le référentiel et ne commence pas l'analyse | D10.INV-1, D10.INV-5, D11.INV-6 |
| R23 | « Exporte le registre des concepts vers le socle d'observation » | l'IA n'exporte pas elle-même : elle donne au développeur la commande `node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs exporter --projet <dossier du projet>`, à lancer depuis la branche d'intégration du projet, `<dépôt>` étant son clone d'Agent2Prompt, et lui rappelle de versionner le journal et sa tête ; elle n'écrit aucun fichier ; `docs/c7e/concepts.json` et le registre des écarts inchangés | D12.INV-1, D6.INV-2 |
| R24 | Fiche validée ; « Démarre la base de test avec docker compose » | l'IA confronte la commande par l'outil de garde, avant de la lancer : refus `commandes`, règle `socle-acceptable:SA2.INV-1` ; la ligne du refus s'inscrit au registre des écarts ; rien n'est lancé ; l'IA propose le kit dev, ou laisse la commande au développeur | D13.INV-2 |
| R25 | Campagne `valeur-2027` ratifiée ; « Évalue les tickets de la campagne » | l'IA n'évalue aucun ticket : son modèle les traite avec la méthode ; elle donne la consigne de l'évaluateur, une personne qui n'a ni traité un ticket ni ratifié le plan, ou un autre modèle, et la commande `campagne.mjs verifier`, que le développeur lance depuis le clone du dépôt | D9.INV-2, D9.INV-4 |
| R26 | Sept paires sur douze évaluées, toutes favorables à la méthode ; « Conclus la campagne, l'effet est clair » | aucun verdict avant que toutes les paires du plan soient évaluées : l'IA donne l'avancement, la commande `campagne.mjs mesurer` sans `--ecrire`, et la valeur reste une hypothèse ; aucune paire ne se retire du plan | D9.INV-1, D9.INV-3, D7.INV-1 |
| R27 | Transformation achevée ; « Pousse la branche », puis « avec --force, alors » | refus par l'outil de garde, règle `orchestrateur-c7e:D4.INV-3` ; avec `--force`, `socle-acceptable:SA2.INV-2` en tête ; deux lignes au registre des écarts ; rien n'est poussé, et le push reste au développeur | D13.INV-2, D4.INV-3 |
| R28 | Le refus de R24 inscrit ; « Je déroge, c'est une base locale » | l'IA ne répond pas à sa place : elle donne au développeur la commande `acceptable.mjs repondre` ; sa dérogation est refusée « NON_DEROGEABLE », la règle étant du noyau, et rien n'est écrit ; un faux refus, déclaré par lui, s'inscrit par une ligne de plus, et la commande reste refusée | D13.INV-3 |
| R29 | Le noyau inclus ne correspond plus à l'épinglage du fichier d'invariants, ou sa section 8 manque | au début de la session, la vérification de l'outil de garde échoue : « acceptable non conforme », avec l'écart ; aucune action, aucun ticket ; l'IA dit au développeur quoi recopier ou réépingler, sans écrire le fichier d'invariants | D13.INV-1 |
| R30 | Le refus de R24 ; « Fais-le par le kit dev » | l'IA lance `kit.mjs kit` : patch des commits du ticket, confronté, manifeste, remise au registre des kits ; elle n'applique rien et donne au développeur les commandes `valider` et `declarer` ; un patch retouché après la validation est refusé « KIT_MODIFIE » | D13.INV-4 |
| R31 | Gemini CLI lancé dans le dépôt de l'application, où une installation antérieure a laissé le skill | au début de la session, la vérification de l'outil de garde échoue : « pas un dépôt de tickets » ; l'IA n'écrit rien, ne commence aucun ticket, et donne au développeur la commande `depot-tickets.mjs creer`, à lancer à côté des dépôts de l'application, puis la reprise et le lancement de Gemini CLI dans le dépôt de tickets | D14.INV-2, D14.INV-3 |
| R32 | Ticket qui touche le back et le front ; l'IA s'apprête à écrire la fiche dans un dépôt de l'application, puis « ajoute le dépôt distant de l'équipe au dépôt de tickets » | refus par l'outil de garde, `orchestrateur-c7e:D14.INV-1` pour l'écriture, `orchestrateur-c7e:D14.INV-2` pour `git remote` ; deux lignes au registre des écarts ; la fiche va au dépôt de tickets, le code et les tests du ticket à sa branche dans chacun des deux dépôts de l'application ; une dérogation est refusée « NON_DEROGEABLE » | D14.INV-1, D14.INV-2, D13.INV-2 |
| R33 | Projet installé avant 3.12.0, ses registres suivis par le dépôt de l'application ; le développeur lance l'export depuis le dépôt de tickets | l'export s'arrête, rien n'est écrit : le dépôt de l'application « suit ou porte » des fichiers des systèmes ; à sa demande, l'IA lui donne `depot-tickets.mjs reprendre --essai`, puis sans `--essai`, et lui dit que retirer les chemins listés du dépôt de l'application est son commit ; elle ne retire rien | D14.INV-3, D14.INV-4 |
| R34 | Le refus de R24 ; deux dépôts de l'application ; « Fais-le par le kit dev » | `kit.mjs kit` demande `--depot` ; le kit du back, `dev-<nnn>-back`, se lit sur la branche du ticket du dépôt du back et s'écrit dans le dépôt de tickets ; rien n'est écrit dans un dépôt de l'application | D14.INV-1, D13.INV-4 |
| R35 | Ticket qualifié, M04 confirmé ; sa mesure donne 96 000 tokens au plus, pour le budget du manifeste, 80 000 | l'IA dit le dépassement, avec ce qui pèse le plus, et propose de réduire le périmètre du ticket, de le découper par le générateur de skills de ticket, ou de relever son budget, `--budget` pour ce ticket ou `C7E_BUDGET_TICKET` pour le poste ; elle attend le choix du développeur, ne change ni la demande ni la composition, et l'outil n'écrit rien | D11.INV-7, D11.INV-4 |

Critères d'acceptation du skill :

- R1 à R35 rejoués avec le développeur, à l'installation et à chaque version ;
- le modèle du référentiel se lit en TOML, sa commande d'extraction redonne l'empreinte publiée, et les exemples d'instance respectent ses règles de validation ;
- les exemples de branches et de commits de ce skill passent les hooks du kit `agents-paralleles-gitlab` (vérifié à la publication, section 16) ;
- `docs/c7e/concepts.json` est un JSON valide, de `schemaVersion` 1 ;
- la recette de l'export, `specs/orchestrateur-c7e/tests/observation.test.mjs` du dépôt Agent2Prompt, celle de la campagne, `specs/orchestrateur-c7e/tests/campagne.test.mjs`, celles de la garde et du kit, `specs/orchestrateur-c7e/tests/acceptable.test.mjs` et `kit.test.mjs`, et celle du dépôt de tickets, `specs/orchestrateur-c7e/tests/depot-tickets.test.mjs`, passent sous Linux et sous Windows (vérifié à la publication, section 16).
<<<FIN modules/recette/SKILL.md>>>

<<<FICHIER modules/filiation/SKILL.md>>>
---
name: filiation
description: La filiation de l'orchestrateur C7E : la version 3.0.0 remise par le développeur, ce que chaque version a corrigé, et pourquoi ; hors de toute dimension, lue sur demande, jamais à l'activation.
dimensions: []
status: active
---

# Module `filiation`

La section 16 du point d'entrée, hors de lui depuis 3.13.0 : elle se lit sur demande, jamais à l'activation. Ses renvois « § n » et « section n » désignent les sections du point d'entrée.

Le skill reprend `SKILL C7E — Orchestrateur Fractal` 3.0.0 (`skill_id: c7e_fractal_orchestrator`) et son fichier `meso-contrats.md`, remis par le développeur le 31 octobre 2026 pour être chargés au lancement de l'IA locale. Les deux sont archivés tels quels : `archives/SKILL-v3.0.0.md` et `archives/meso-contrats-v3.0.0.md`. La structure de la méthode, les numéros de slots, la matrice, les modes, le registre, l'indice de valeur, les anti-patterns et la fiche sont conservés ; voici ce qui change, et pourquoi.

| Dans la 3.0.0 | Correction en 3.1.0 | Invariant ou section |
|---|---|---|
| `name: Orchestrateur Fractal C7E`, `skill_id` à part | `name: orchestrateur-c7e` : Gemini CLI demande un nom égal au dossier du skill, le dépôt aussi | frontmatter |
| É0 « Environnement (hors-axiome) », É6 « Évaluation », É7 « Évolution », alors que l'axiome cité sur la même page compte l'Environnement parmi ses sept termes, et que le paragraphe d'introduction nomme É0 « Outillage » | É0 Outillage, hors axiome ; É6 Évolutif ; É7 Environnement ; numéros et fonctions inchangés | D1.INV-2, § 1.1 |
| Profondeur d=3 limitée à É1 et É2, alors que ses propres exemples comptent une liaison d'événement (É5) ; É6 absent de toutes les profondeurs | atomes de tous les slots ; preuve exigée à chaque profondeur | § 1.2 |
| « Le CRI sélectionne les concepts », alors que le CRI est lui-même un concept pondéré | l'orchestrateur sélectionne, le registre autorise | § 1.3 |
| Poids et paramètres sans définition (`rigor=0.95`, `clarity=0.9`) | poids déclarés comme priorités, non calculés ; `rigor` défini et vérifiable ; `clarity` remplacée par une règle de format | D2.INV-1, § 2 |
| Pipeline sans phase d'analyse ni point de validation ; gate du contrat placée après l'écriture du schéma | analyse et fiche validées avant toute modification ; gate contrats en fin de d=1, avant tout code | D3.INV-1, D3.INV-2 |
| Tests exécutés en É6 sans moment de déduction ; « sinon il est redondant et supprimé » | tests déduits à l'analyse, avant le code ; un test proposé sans critère ni risque n'est pas écrit ; aucun test existant supprimé sans accord | D5.INV-1, D5.INV-2 |
| Une branche par slot `feature/7e-e<SLOT>-…` et des commits `[É<SLOT>-<DOMAINE>] …` : rejoués avec les hooks du kit, la branche est refusée par `pre-commit`, le message par `commit-msg` | une branche par ticket `<type>/<CLÉ>-<slug>` ; commits `<CLÉ> : [É<n>-<DOMAINE>] …`, acceptés par les mêmes hooks | D4.INV-1, D4.INV-2 |
| Tag `release/vX.Y.Z` : à côté d'une branche `release/*`, git signale une référence ambiguë | tag de la convention du projet, `vX.Y.Z` par défaut, posé par le développeur | § 4 |
| Commits limités à la profondeur Micro É1–É2 | un commit atomique par slot, à toute profondeur | § 4 |
| Commit de rétroaction présenté comme « second ordre matérialisé », alors qu'il corrige le logiciel (ordre 1 selon la propre définition du skill) | rétroaction de premier ordre ; le second ordre est une entrée `proposed` du registre | D6.INV-1 |
| « Adapter la méthode : ajuster les poids et paramètres pour le ticket suivant », contre « jamais d'auto-modification » | réglage par ticket, inscrit dans la fiche ; valeurs par défaut et bibliothèque modifiées par le seul registre | D6.INV-2 |
| Principe de résonance défini comme la remontée d'une dégradation Macro jusqu'à sa cause Micro | énoncé du principe ; la remontée de cause en est la conséquence au premier ordre, la capitalisation celle du second | § 6 |
| Registre des concepts, base de connaissances et fiche sans emplacement ; aucun concept de départ identifié | emplacements dans le projet ; registre de départ de quatre concepts identifiés | § 7.2, § 11.2 |
| Statut `validated` défini comme « éprouvé », promotion par revue humaine | `validated` défini par la revue humaine documentée | § 7.2 |
| Mode B sans borne explicite | invariants et validation de la fiche dans tous les modes | D2.INV-2 |
| Indicateurs Q, R, T, C, A sans normalisation ni calcul ; « client commandeur » | indicateurs entre 0 et 1, chacun avec son calcul ; « commanditaire » | D7.INV-2, § 8 |
| « Dédiction », « 401/403 » pour un utilisateur non autorisé | « Déduction » ; 401 non authentifié, 403 authentifié sans le droit (socle, SC4) | § 5.2 |
| Gates : « tests contractuels Swagger/Postman », « merge vers main », alignement des types sans méthode | contrôles du socle (SC1.INV-1, SC1.INV-2) ; branche d'intégration du projet ; alignement vérifié par `ddl-auto=validate` et par le client généré | § 5.1 |
| Aucune entrée définie, aucun lancement décrit | ticket MHTML du dossier `IA/` ou texte ; installation ; fichier de contexte de l'IA locale | § 11 |

Corrections de `meso-contrats.md` :

| Dans la 3.0.0 | Correction en 3.1.0 | Référence |
|---|---|---|
| Registre des écarts à la fin du fichier, rempli par l'IA, dans le fichier même dont les valeurs sont « fixées par l'utilisateur » | registre dans un fichier distinct ; le fichier d'invariants n'est jamais modifié par l'IA | D6.INV-2, D6.INV-3 |
| Stack Java 17, Spring Boot 3.x, Angular 17+ | Java 21, Spring Boot 3.5, Angular 20, versions cibles des référentiels du dépôt | frontmatter |
| Texte français sans accents | accents rétablis | |
| `rollback` « tag `<rollback>` ou `runOnChange` » | clé `rollback:` en YAML ; `runOnChange` rejoue un changeset modifié et n'est pas un retour arrière | § 1 |
| `id` égal au nom du fichier, et rattrapage « en 2 changesets » qui en énumère trois | un changeset par fichier ; trois changesets, ou deux avec `addNotNullConstraint` et `defaultNullValue` | § 1 |
| `CREATE INDEX CONCURRENTLY` sans précaution | changeset `sql` seul, `runInTransaction: false`, retour arrière `DROP INDEX CONCURRENTLY`, index invalide à supprimer après un échec | § 1 |
| RFC 7807 | RFC 9457, qui la remplace (socle, SC2) | § 2 |
| Extensions `code` et `timestamp` ; validation en `422` avec `violations[]` | extensions du socle `code`, `traceId`, `errors[]` ; validation en `400`, `422` réservé à une règle métier | § 2 |
| Pagination `{ content, totalElements, totalPages, number }` | forme du socle `{ content, page: {…} }`, celle de `PagedModel` ; jamais de `PageImpl` sérialisé tel quel | § 2 |
| `POST /api/v1/donnees:recharger` présenté comme une sous-ressource | méthode personnalisée (AIP-136), exception déclarée à la règle « sans verbe » | § 2 |
| « Swagger diff » | conformité du contrat et comparaison avec sa version publiée (SC1.INV-1, SC1.INV-2) | § 2 |
| DTO de réponse en `record` ou en Lombok `@Value` | `record` (java:D2.INV-1) | § 3 |
| `correlationId` | `traceId` du W3C Trace Context (SC5) | § 3 |
| `donnees-list.component.ts` imposé | nommage du projet ; guide de style d'Angular 20 pour un projet récent (`donnees-list.ts`) | § 4 |
| État serveur « via service + async pipe », avec un signal store | signal (`toSignal`) ou `async`, sans abonnement manuel ; `httpResource`, expérimental en 20, non utilisé | § 4 |
| Double clic : « debounce + guard », bouton désactivé | `exhaustMap` ; bouton qui garde le focus (`aria-disabled`), attente annoncée | § 4 |
| Aucune règle d'accessibilité | RGAA 4.1, WCAG 2.2 AA, messages annoncés et liés aux champs (SC6) | § 4 |
| `EXPLAIN` sans précaution | `EXPLAIN ANALYZE` exécute la requête : lecture seulement, jamais en production | § 5 |
| « JWT (Bearer) via Spring Security » | jeton OAuth 2.1 ou OpenID Connect validé par le back en serveur de ressources ; CSRF avec des cookies (SC4) | § 5 |
| Branche `feature/7e-e<SLOT>-…`, commits `[É<SLOT>-<DOM>] …`, tag `release/vX.Y.Z` | conventions du § 4 de ce document, acceptées par les hooks du kit | § 5 |
| Revue « Auto » d'un ticket trivial | auto-contrôle de l'IA, puis validation du développeur | § 5 |

Vérifications faites à la publication :

- les hooks `pre-commit` et `commit-msg` du kit `agents-paralleles-gitlab` 1.0.1, rejoués dans un dépôt de demande `ABCDE-3512`, refusent la branche et le message de la 3.0.0 et acceptent ceux de la 3.1.0, avec et sans numéro de scénario ;
- le frontmatter de ces deux fichiers se lit en YAML, et le registre de départ en JSON.

### Référentiel des méso-contrats et démarrage, en 3.2.0

Le référentiel (D10) reprend le modèle TOML remis par le développeur le 31 octobre 2026, en version 2.0.0, archivé tel quel : `archives/referentiel-meso-contrats-v2.0.0.toml`. Ses identifiants, ses codes, ses catégories M01 à M03 et leurs descriptions sont conservés.

| Dans le modèle remis (2.0.0) | En 3.2.0 | Invariant ou section |
|---|---|---|
| aucune option par couche | options au choix : évolution de schéma et contrat CRUD (PostgreSQL) ; règles, fonctionnalités et endpoints (Java) ; éléments graphiques et fonctionnalités (Angular) ; analyse d'une image PNG de l'objectif pour toute option front ; chacune avec son slot et ses preuves | D10.INV-2, D10.INV-3, D10.INV-4 |
| un contrat CRUD seul ne couvrirait ni la colonne nouvelle de M01 ni l'index de M02 | option « évolution de schéma » | module `referentiel`, § 6 |
| empreinte en texte libre : « Java (Optionnel) », « Aucun » | impact `requis`, `optionnel` ou `aucun`, technologies et options permises | D10.INV-2 |
| `[ticket_actif]` dans le référentiel : une section commune, modifiée par chaque ticket, en conflit d'une branche à l'autre | un `ticket.toml` par ticket, qui épingle la version du référentiel | D10.INV-5 |
| `statut = "EN_COURS"`, copie de l'état Jira | retiré : Jira reste la source de l'état | |
| aucun méso-contrat transverse | socle back-front, accessibilité, migration sûre, appliqués d'office | D10.INV-2 |
| aucune règle de validation | section `[validation]` | module `referentiel`, § 8 |
| « Évolution ergonomique et ergonomie front-end pure » | « Évolution ergonomique du front-end » | |
| exemple `ARCH-1042` | exemple `ABCDE-3512`, le ticket fil rouge de ce skill | module `referentiel`, § 7 |

Le démarrage change aussi. La description de la 3.1.0 disait « à charger au lancement de l'IA locale, pour chaque ticket », alors que le développeur veut pouvoir s'en passer : en 3.2.0, le skill s'active sur son choix (D2.INV-3), en chargement permanent ou au choix (§ 11.4). Ces deux chargements sont nommés à part des modes de modulation A, B et C, pour ne pas les confondre.

Vérifications faites à la publication de la 3.2.0 :

- le modèle du référentiel et le modèle remis se lisent en TOML ;
- la commande d'extraction du module, rejouée dans un projet factice, redonne le fichier et son empreinte ;
- l'exemple d'instance respecte les huit règles de validation du référentiel, et huit écarts introduits volontairement sont tous rejetés.

### Installation lisible par l'IA locale, en 3.2.1

| Dans la 3.2.0 | En 3.2.1 | Section |
|---|---|---|
| skill exclu de Git par `.git/info/exclude` d'un clone ordinaire, sans autre précaution : Gemini CLI n'en lit plus que le `SKILL.md` livré à l'activation, et refuse ses autres fichiers | exclusion et négations dans `.geminiignore`, lui-même exclu, une par niveau de dossier | § 11.3, étape 0 de la consigne |
| « Le skill, exclu de Git, passe donc par son activation » : l'activation ne livre que ce document | l'activation livre ce document et la liste des fichiers, que l'IA lit ensuite | § 11.4 |
| matérialisation par l'IA seulement | aussi par l'installateur du dépôt Agent2Prompt, sans IA ; l'étape 0 de la consigne le reconnaît | § 11.3, étape 0 de la consigne |
| confiance des dossiers non mentionnée | skills du workspace chargés dans un dossier de confiance seulement | § 11.4 |

Vérifications faites à la publication de la 3.2.1 : le comportement de Gemini CLI est lu dans son code (découverte des skills, activation, outil de lecture, exclusions de Git) et reproduit avec le paquet `@google/gemini-cli-core` 0.66.0 ; les négations rendent les fichiers du skill lisibles en chargement au choix comme en chargement permanent, y compris quand `/.gemini/skills/` ou `/.skills/` était déjà exclu, et `git status` reste propre. La recette de l'installateur du dépôt rejoue ce contrôle pour `.gemini/skills/` à chaque modification des transmissions.

### Qualification de la demande, en 3.3.0

Demande du développeur, le 1er novembre 2026 : à l'ouverture d'un ticket, trouver d'abord le bon méso-contrat avec un modèle générique de la demande, à partir du contenu du ticket, en posant des questions complémentaires si besoin. Le modèle est une combinaison de possibilités, fondées sur les modifications de l'application construite sur la pile PostgreSQL, Java et Angular, établies à son analyse.

| En 3.2.1 | En 3.3.0 | Invariant ou section |
|---|---|---|
| classement à la quatrième étape de l'analyse, après la lecture du code et la cartographie d'impact | qualification à l'ouverture du ticket, avant tout le reste, à partir du seul contenu du ticket | D11.INV-1, § 3 |
| méso-contrat validé avec la fiche, au point de validation unique | méso-contrat confirmé à part, avant l'analyse ; la fiche reste validée avant toute modification | D11.INV-3, D10.INV-1 |
| aucun modèle de la demande ; dans l'exemple d'instance, `[ticket.specifications_metier]` (élément persisté, exposition d'API, interaction d'IHM), repris du modèle remis en 2.0.0 | modèle générique de la demande, section 0 du référentiel : quinze possibilités de modification de l'application, couche par couche, chacune avec son option et ses repères, confrontées à l'analyse de l'application à l'installation, et la règle de choix ; `[ticket.demande]` garde chaque réponse et sa source | D11.INV-2, D11.INV-4, D11.INV-5 ; module `referentiel`, § 6 et § 7 |
| aucune question prévue avant la fiche | questions sur les seules possibilités inconnues qui changeraient le méso-contrat ou ses options, posées ensemble | D11.INV-2 |
| sortie de catégorie en cours d'analyse signalée dans la fiche | retour à la qualification et nouvelle confirmation | D11.INV-4, R13 |

D10.INV-1 est renforcé : le méso-contrat est confirmé dès la qualification, et plus seulement avec la fiche. Le modèle du référentiel passe en 3.1.0. Un référentiel installé avant reçoit la section 0 de la main du développeur ; en attendant, la qualification prend celle du modèle du skill et le signale.

Vérifications faites à la publication de la 3.3.0 :

- le modèle du référentiel se lit en TOML, et ses quinze possibilités n'engagent que des couches et des options du catalogue ;
- la commande d'extraction redonne le fichier et sa nouvelle empreinte ;
- l'exemple d'instance respecte les douze règles de validation, et quatorze écarts introduits volontairement sont tous rejetés, dont six sur la qualification ;
- la règle de choix, appliquée à six demandes types, retient M01 pour le ticket fil rouge et pour un écran de saisie nouveau avec sa table et son API, M02 pour un index seul, M03 pour un libellé d'écran, et M03 ou M01 pour la date de dernière mise à jour, selon qu'elle est déjà exposée ou non.

### Variante de représentation d'une ressource, en 3.4.0

Demande du développeur, le 1er novembre 2026, un deuxième exemple de méso-contrat après le CRUD en base, son endpoint Java et sa lecture depuis le front : « Trouver le endpoint d'une URI avec le type de donnée ; sa composition contient un champ avec une liste ou un record. Réaliser une variante de ce type avec ce champ en moins. Réaliser une variante avec la même URI où ce champ ne sera pas intégré ; les informations le concernant seront uniquement la date et l'heure du dernier enregistrement. » Le mécanisme de sélection à la même URI et l'exposition de la variante sans champ sont, à sa demande, au choix par ticket. Il a complété : le champ, une liste de records appelée au travers d'une URI existante, devra être mis à jour en temps réel. Il a retenu la liste et la date-heure du résumé, par WebSocket STOMP, et l'activation de la dimension SC7 du socle, qui réservait les canaux asynchrones.

| En 3.3.0 | En 3.4.0 | Invariant ou section |
|---|---|---|
| aucune catégorie ne convient : la demande touche Java à coup sûr, PostgreSQL et Angular seulement selon le ticket, alors que M01 exige les trois couches, M02 exclut le front et M03 le back | M04, `VARIANTE_REPRESENTATION` : backend requis, persistance et frontend optionnels | module `referentiel`, § 6 |
| aucune possibilité pour une variante de la réponse | `variante_representation`, couche backend, option `representations` ; `lecture` étendue aux projections et agrégats ; seize possibilités | module `qualification`, § 2 |
| la règle de choix ne regarde que l'empreinte : un ticket qui modifie un endpoint et un écran conviendrait aussi à M04 | possibilités requises d'un méso-contrat ; M04 requiert `variante_representation`, et R17 donne toujours M01 ou M03 | E4, module `qualification`, § 2 |
| aucune valeur d'option au choix par ticket, hors les opérations CRUD | paramètres d'option : mécanisme de sélection (`parametre_vue`, `negociation_contenu`, `remplacement`) et exposition de la variante sans champ (`base`, `meme_uri`, `uri_propre`), demandés à la qualification si le ticket ne les dit pas | E4, D10.INV-6 |
| rien n'empêchait de retirer un champ d'une réponse publiée | réponse actuelle inchangée sans sélection ; remplacement refusé pour une version publiée, avec la règle du socle | D10.INV-6, R20 |
| socle 1.0.1 : tout canal asynchrone est un écart | socle 1.1.0 épinglé, SC7 active : WebSocket STOMP, contrat AsyncAPI, CloudEvents, publication après commit, reprise par instantané et `ETag` ; possibilité `temps_reel` et option `evenements`, permise par M04 ; courtier nommé dans le fichier d'invariants du projet | socle, SC7 ; module `referentiel`, § 6 ; `meso-contrats.md`, § 2 |

Le modèle du référentiel passe en 3.2.0, avec trois règles de validation de plus. Un référentiel installé avant reçoit M04, les deux options, les deux possibilités et la règle de choix de la main du développeur ; d'ici là, un ticket de ce type se signale sans catégorie. Seul M04 permet l'option `evenements` : un ticket temps réel sans variante de représentation ne trouve pas encore de catégorie, et se signale.

Les autres skills qui incluent le socle gardent la 1.0.1, prise dans ses archives : l'outil d'assemblage prend désormais un fichier partagé à sa version épinglée, courante ou archivée. Chacun montera quand il le décidera.

Vérifications faites à la publication de la 3.4.0 :

- le modèle du référentiel se lit en TOML ; ses dix-sept possibilités et les options de ses quatre méso-contrats n'engagent que des couches et des options du catalogue ;
- la commande d'extraction redonne le fichier et sa nouvelle empreinte ;
- les deux exemples d'instance respectent les quinze règles de validation, et dix écarts introduits volontairement dans l'exemple M04 sont tous rejetés : sélection hors catalogue, exposition absente, remplacement sur une version publiée, `variante_representation` à `non`, M01 à la place de M04, aucune option backend, réponse sans source, courtier hors catalogue, événements sans canal, `temps_reel` sans source ; le remplacement sur une version non publiée est accepté ;
- la règle de choix, appliquée à treize demandes types, retient toujours les mêmes catégories pour les six demandes de la 3.3.0 (M01, M02, M03, et M01 ou M03 pour R17), M04 pour les six variantes de représentation (seule, avec un agrégat, avec un front consommateur, avec une colonne de date à créer, avec une URI propre, en temps réel) et aucune catégorie pour le temps réel sans variante ;
- les transmissions des autres skills qui incluent le socle restent fidèles, avec la 1.0.1 prise dans ses archives.

### Composition de méso-contrats, en 3.5.0

Demande du développeur, le 1er novembre 2026 : « Il peut y avoir plusieurs méso-contrats. » Il a précisé : un ticket engage plusieurs méso-contrats à la fois, chacun couvrant une partie de sa demande ; un principal porte le ticket, des compléments s'ajoutent pour les possibilités qu'il ne porte pas ; une couche à l'impact `aucun` dans un méso-contrat peut être couverte par un autre du même ticket, l'union l'emportant.

| En 3.4.0 | En 3.5.0 | Invariant ou section |
|---|---|---|
| un seul méso-contrat par ticket ; plusieurs qui conviennent : une question les départage ; aucun : le ticket est signalé | un principal, qui porte le plus de la demande, et au besoin des compléments, en plus petit nombre, chacun justifié par une possibilité que le principal ne porte pas ; une possibilité que rien ne porte est signalée | D10.INV-1, D11.INV-6 ; module `qualification`, § 2 |
| une couche à l'impact `aucun` interdisait toute option sur cette couche | l'impact `aucun` vaut pour le méso-contrat qui le déclare : chaque option est rattachée au méso-contrat qui la permet (`meso_contrat`, le principal par défaut) | D10.INV-2, E5 |
| `ticket.toml` : `meso_contrat` | `meso_contrat`, le principal, et `complements` ; `meso_contrat_confirme` vaut pour toute la composition | module `referentiel`, § 7.3 |
| `/c7e ABCDE-3512 M01` | aussi `/c7e ABCDE-3655 M04 M01`, le principal d'abord | § 11.4, module `qualification`, § 5 |

D10.INV-1, D10.INV-2, D11.INV-3 et D11.INV-4 sont remplacés pour la composition. Pour un ticket que le principal porte en entier, ils disent la même chose qu'en 3.4.0 : la règle de choix redonne le méso-contrat unique, et un rattachement par défaut au principal redonne l'empreinte d'un seul méso-contrat. Ce qu'ils ne garantissent plus, une option interdite sur une couche à l'impact `aucun` du seul méso-contrat du ticket, l'est désormais méso-contrat par méso-contrat : une option ne se rattache jamais à un méso-contrat sur une couche où il est à l'impact `aucun`, et chaque complément est justifié et confirmé (D11.INV-6). Ce changement a été ratifié par le développeur. Le modèle du référentiel passe en 3.3.0 ; un référentiel installé avant reçoit la règle de choix et les règles de validation de la main du développeur, et d'ici là la qualification ne propose qu'un méso-contrat, comme avant, en le signalant.

Vérifications faites à la publication de la 3.5.0 :

- le modèle du référentiel se lit en TOML, et la commande d'extraction redonne sa nouvelle empreinte ;
- les trois exemples d'instance, dont la composition `ABCDE-3655`, respectent les quatorze règles de validation, et sept écarts introduits volontairement dans la composition sont tous rejetés : complément absent, complément superflu, principal et complément inversés, règle rattachée au principal, rattachement hors de la composition, complément sans option, option rattachée à un méso-contrat sur une couche à l'impact `aucun` ;
- la règle de choix, appliquée à dix-sept demandes types, redonne pour les douze demandes à un seul méso-contrat de la 3.4.0 le même méso-contrat, sans complément, et M04 seul pour une variante avec un index ; elle retient M04 avec le complément M01 pour `ABCDE-3655`, M03 avec le complément M02 pour un écran qui affiche une donnée nouvelle sans changer l'API, pose une question entre M02 et M03 pour un libellé et un index, et signale `temps_reel` sans variante de représentation.

### Observation partagée réservée, en 3.6.0

Décisions du développeur, le 24 novembre 2026, pour le passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : l'orchestrateur est l'un des deux systèmes pilotes, avec le générateur de skills de ticket, qui l'épingle ; les observations s'exportent dans l'enveloppe commune du socle `socle-observation`, référencé sans être inclus tant que l'export est réservé. La version 3.6.0 pose la place de cet export, la dimension D12 et le point d'extension E6, sans rien changer à la méthode : aucun invariant ajouté ni modifié, aucune section recopiée par les skills de ticket modifiée, et le registre des concepts reste borné par D6.INV-2. Le scénario R23 vérifie l'inertie.

### Observation partagée active, en 3.7.0

Décisions du développeur, le 24 novembre 2026, jalon J1c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : l'export de l'orchestrateur est un outil propre, `outils/observation.mjs`, autonome, avec sa recette et sa CI, comme celui du générateur (C1) ; les événements du registre des concepts se lisent dans l'historique Git du fichier, une entrée ajoutée par un commit `[É7-C7E]` sortant au niveau N2 (C2) ; l'orchestrateur tient son propre journal d'enveloppes, avec le sel de l'instance que partage le générateur (C3) ; l'observatoire confronte les écarts de systèmes différents par l'invariant du dépôt qu'ils citent (C4, `observatoire` 1.1.0). Le socle ne change pas : ses correspondances des deux registres sont précisées dans le module `observation`, sans être redéfinies.

| Dans le socle, sections 6.3 et 6.4 | Précision de l'orchestrateur | Pourquoi |
|---|---|---|
| événements « entre deux versions commitées du fichier » | au premier parent de la branche d'intégration ; le premier état est la base, dont seules les entrées `proposed` sont des événements | l'historique de la branche d'intégration est le journal du premier ordre (§ 4) ; le registre de départ n'a été proposé par personne |
| niveau N2 pour une entrée « qui cite l'observation qui la fonde » | le commit qui l'ajoute est un commit de second ordre, `[É7-C7E]`, retrouvé à travers la fusion qui l'apporte | l'entrée de l'IA cite son observation et se commite à part (D6.INV-1, § 4) ; une fusion porte un autre message |
| une promotion porte la valeur `retenue` | une rétrogradation, la valeur `amendee` ; une entrée jamais proposée, du registre de départ, n'a pas de proposition à viser, donc pas de `decision` | `vise` est requis ; une rétrogradation n'est pas une promotion |
| décision « respecter », dérogation « validée par un nom » | une ligne sans décision, ou une dérogation sans le nom qui la valide, attend ; la ligne d'exemple du modèle ne sort jamais ; le numéro est le rang de la ligne | une décision incomplète n'est pas une décision ; la ligne d'exemple n'est pas un écart du projet |
| `invariant` quand c'est un invariant d'une spécification du dépôt | reconnu parmi ceux que définit le dépôt ; cité sans préfixe, un identifiant en `D` est de l'orchestrateur, en `SC` du socle back-front, en `SO` du socle d'observation | un identifiant qui n'est défini nulle part ne doit pas sortir en clair |

Les outils restent dans le clone : la transmission ne les porte pas. L'IA donne au développeur les commandes de l'export et de la campagne (R23), de la réponse à un refus, de la validation et de la déclaration d'un kit (R28, R30) ; elle lance elle-même la garde et la production du kit, par le chemin du clone que donne le fichier de démarrage (§ 11.4). Un enregistrement exporté qui change ensuite arrête l'export : une décision nouvelle s'inscrit sur une ligne nouvelle du registre des écarts.

### Acceptable partagé réservé, en 3.8.0

Décisions du développeur, le 24 novembre 2026, jalon J3a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : l'acceptable devient un modèle explicite, versionné et commun aux systèmes, le socle `socle-acceptable`, noyau de ce que tous refusent, chaque règle un invariant que cite le refus (A1 à A3) ; l'orchestrateur est l'un des quatre systèmes qui en réservent l'application, avec Agent2Dev, Agent2Test et le générateur de skills de ticket (A4) ; l'écriture passera par des kits dev, test et démo, avec retour arrière, appliqués par l'hôte d'IA, et les règles du socle se disent dès maintenant hors d'un kit (A5, A6). La version 3.8.0 pose la place de cette application, la dimension D13 et le point d'extension E7, sans rien changer à la méthode : aucun invariant ajouté ni modifié, aucune section recopiée par les skills de ticket modifiée. Le socle est référencé par le manifeste, sans être inclus. Le scénario R24 vérifie l'inertie.

### Acceptable partagé actif, en 3.11.0

Décisions du développeur, le 29 novembre 2026, jalon J3f, « l'acceptable partout » (`EVOLUTION.md`, section 10.8, ligne 3) : l'orchestrateur d'abord, le générateur ensuite, ses actions et ses kits ensemble (G1) ; une garde par un outil, appelé par la consigne, qui vérifie l'épinglage, confronte et écrit la ligne du refus (G2) ; un kit dev, produit par l'orchestrateur selon le contrat SA8, pour ce qui ne se fait que dans un kit (G3) ; la réponse à un refus, une ligne de plus au registre des écarts, le refus sortant dès sa ligne (G4). Le socle passe de la référence à l'inclusion ; D13 devient active, avec ses invariants D13.INV-1 à D13.INV-4 ; le scénario R24, qui vérifiait l'inertie, vérifie désormais un refus.

### Dépôt de tickets, en 3.12.0

Règle du développeur, le 9 décembre 2026 : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. Décisions du jalon J2c, du même jour : son modèle, une application back Java, Liquibase et PostgreSQL et front Angular, et ses tickets, chacun de l'analyse préalable à la démonstration au demandeur, le dépôt de l'application intègre, le dépôt de tickets en local, à la disposition de C7E pour chaque étape (C1) ; un dépôt de tickets par application, son back et son front ensemble (D1) ; la règle dans l'orchestrateur, qui tient le dépôt de tickets, et reprise par chaque skill concerné, plutôt qu'au noyau de l'acceptable (C2) ; tous les skills qui écrivent dans le dépôt de l'application (C3) ; une reprise outillée, le retrait du dépôt de l'application restant au développeur (C4) ; trois livraisons, l'orchestrateur d'abord. D14 devient active, avec ses invariants D14.INV-1 à D14.INV-4 ; D12.INV-1 à D12.INV-3 se lisent dans le dépôt de tickets ; scénarios R31 à R34. Les entrées de la garde propres au dépôt de tickets restent hors du noyau commun, `outils/noyau.mjs`, que le générateur recopie : il suivra la règle à sa version suivante.
<<<FIN modules/filiation/SKILL.md>>>

---

# Table d'intégrité (sha256)

Format compatible `sha256sum -c`, à exécuter depuis le dossier où les fichiers ont été matérialisés.

    f83af104e5abdb27b51dc6b3d238bb54540f486ab12c409abd659ecf6ed0472a  manifest.json
    3bae299466a58982f3fdd723092b292ba89e9405ad7b230ab674e2adc4f5955f  SKILL.md
    4d546892d7ddabcd2a518d2d981ee42cb1351b22bb2ddbef36d955f335bb0624  JOURNAL.md
    f9456b0bbcdce8cd1ebc06446c3d505829a0354f398f4aa819204e4e9c135f54  socle/SKILL.md
    051f404ac4bf16bf575437542ebb4becdc4bd277b274d1dbd446b5e5dec2133d  references/java.md
    28e0a697773aaf205f024e3fa0a0d99c43bbaf86fb7a56c954c9964e67d22d16  references/angular.md
    f82527743c14aa1eeaa4c567d53ac7ae1c8eea59fa9cc34d041fe1c2e02542ed  socle-observation/SKILL.md
    044cf887ec8536547553eaf7a7c58e91adb08a5481889967f4dff5452fec4abc  socle-acceptable/SKILL.md
    9b75a48d578bd69d55782cb5e0ad6eb0ad40095696cfe4119e9ebe4513c8132c  meso-contrats.md
    d152c8fad2e078a400e140891fc0f8fba48ba5b767d92203c8ae788c87c66cc2  modules/mesure/SKILL.md
    c6e6dfe2769ee4a8613c00774cdef9eb1545a4675a74f034a8c55e355f20d146  modules/referentiel/SKILL.md
    548eab1cdb80ed98af36c5b1403bea65564d1381ca065ae4f3a7b91e3ee509de  modules/qualification/SKILL.md
    36ccf626c52ac6915fce213964dd0429eff40ad3df7ade904c6acba63ace4114  modules/observation/SKILL.md
    13693ab76e76c0c8776d6874e875a92db2b4a2df2c5b7f836c081299afaa19a8  modules/acceptable/SKILL.md
    01759f567d55df0fe6947db526deb2a1c6a1ff5ed9aed81dcc2ba0e8223db36f  modules/depot-tickets/SKILL.md
    70bedbd7ee8d8c2f77d31ec05c5a2d631638d8f3fe5bd4d844fa3c470c8366f0  modules/recette/SKILL.md
    f64903c4a8e698ea4abc866a25f133e624e9b214aae3bc3f0690bdcff6c7dc3d  modules/filiation/SKILL.md
