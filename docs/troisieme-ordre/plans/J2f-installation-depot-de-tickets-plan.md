# J2f : l'installation au dépôt de tickets — plan

> **Statut** : ratifié le 2026-12-15, I1 (a), I2 (a), I3 (a), I4 (a) ; réalisé, pull request n° 149, fusionnée le 2026-12-15 à 11 h 48 (`5b885b9`) ; consignation, pull request n° 150, fusionnée à 12 h 58 (`91f8ffe`).
> **Comptes lus avant le plan** (commit `1dd68f2`) : 104 pull requests, délai médian 34 min, maximum 41,1 h ; 22 reprises, 31 commits de plus ; 299 points hors plan, médiane 8, lus sur 38 des 41 lignes ; 42 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune ; 7 commits refusés sur 153 contrôlés, dans 4 des 145 pull requests relevées ; fusion malgré un refus : n° 14 ; au-delà du plafond : aucune ; correctifs de références : 1

## 1. Objet

L'orchestrateur le dit à sa section 11.3 : l'installation se fait dans le dépôt de tickets, jamais dans un dépôt de l'application.

Les deux installateurs du dépôt ne le vérifient pas :

- `tools/installer.mjs` installe un skill au niveau du dossier courant, par défaut ;
- `installer.mjs`, à la racine, installe au niveau utilisateur, par défaut, et au niveau d'un projet avec `--workspace`.

Au niveau d'un projet, ils y écrivent :

- les skills, dans `.gemini/skills/` ;
- les agents et les commandes ;
- `.geminiignore` ;
- l'exclusion locale de Git ;
- l'état de l'installateur.

Dans un dépôt de l'application, c'est un ajout au dépôt du client.

## 2. Constats du 15 décembre, sur `main` (`1dd68f2`)

- **Aucun refus.** Dans un dépôt Git ordinaire, `tools/installer.mjs --tous --essai` installerait tous les skills permis au niveau d'un projet.
- **Le précédent du générateur.** Depuis 1.9.0 (D12), l'installateur de l'arbre du générateur vérifie d'abord le dépôt de tickets, puis appelle `tools/installer.mjs --workspace`.
  - Seul son retrait sans archive se lance aussi dans un dépôt de l'application, pour en sortir un arbre installé avant 1.9.0.
  - Ce retrait passe par `tools/installer.mjs --retirer`.
- **Déjà au niveau utilisateur seul** : `analyse-projet` et `observatoire`.
- **Les modes d'emploi qui installent au niveau d'un projet** : orchestrateur, générateur, agent-tdd-jira, sonarqube, java, angular, skill4appli et capture-sprint-jira, plus le README.
  - Ceux de scenario-playwright, de l'observatoire et d'analyse-projet installent au niveau utilisateur. Ils ne changent pas.
- **La recette de l'installateur** est verte à sa dernière exécution sur `main` (PR n° 147, `652ac57`). Elle comprend le contrat avec Gemini CLI, qui installe tout dans un dépôt Git ordinaire.

## 3. Ce que livrerait J2f

- **La garde, au niveau d'un projet, avant d'écrire.**
  - C'est celle de l'orchestrateur, `outils/depots.mjs`, importée du clone, comme l'export de l'observatoire.
  - Un écart arrête l'installation sans rien écrire : ni skill, ni `.geminiignore`, ni exclusion locale, ni état.
  - Le message dit l'écart et propose les deux voies : le dépôt de tickets, ou `--utilisateur`.
- **`--liste` et `--retirer`**, selon I2.
- **Les recettes.**
  - Les workspaces de `tools/installer.test.mjs`, de `tools/installer-racine.test.mjs` et du contrat avec Gemini CLI deviennent des dépôts de tickets.
  - Des tests de refus s'ajoutent.
- **Les modes d'emploi**, selon I3.
- **Les spécifications**, selon I4.
- **La section du CHANGELOG**, qui déclare ses points hors plan (EV37).

## 4. Questions à ratifier

**I1. Où l'installation au niveau d'un projet est-elle permise ?**
- (a) **Recommandé.** Seulement dans un dépôt de tickets conforme. Le niveau utilisateur reste ouvert. Tout autre dossier est refusé, un dépôt de l'application compris.
- (b) Dans un dépôt de tickets, ou ailleurs avec une option explicite, à la charge du développeur.
- (c) Un avertissement seulement, sans refus.

**I2. Que faire des installations déjà faites dans un dépôt de l'application ?**
- (a) **Recommandé.** `--retirer` et `--liste` y restent permis, puisqu'ils n'ajoutent rien.
  - La migration se fait en deux temps, expliqués aux modes d'emploi : installer au dépôt de tickets, puis retirer du dépôt de l'application.
  - Le retrait d'un arbre par le générateur continue de marcher.
- (b) Une commande de migration, qui fait les deux en une fois.
- (c) Tout refuser dans un dépôt de l'application, le retrait compris.
  - Le développeur efface à la main.
  - Le retrait d'un arbre par le générateur, que D12 permet là, cesse de marcher.

**I3. Quels modes d'emploi mettre à jour ?**
- (a) **Recommandé.** Le README et les huit modes d'emploi qui installent au niveau d'un projet. On y installe depuis le dépôt de tickets, ou avec `--utilisateur`.
- (b) Le README et le mode d'emploi de l'orchestrateur seulement.

**I4. Quelles spécifications changent ?**
- (a) **Recommandé.** Aucune.
  - L'orchestrateur dit déjà l'installation au dépôt de tickets.
  - Le générateur garde déjà son arbre.
  - Les installateurs sont des outils du dépôt, sans version, donc il n'y a pas de cascade.
- (b) Les en-têtes de transmission de l'orchestrateur et du générateur, qui citent l'installateur au niveau d'un projet, le disent aussi. Cela fait deux correctifs, avec la cascade de références qui s'ensuit (EV38).

## 5. Vérifications prévues

- La recette de l'installateur, le contrat avec Gemini CLI compris, sous Linux et sous Windows.
- La recette transverse, dont l'installation passe par `tools/installer.mjs` dans un dépôt de tickets : elle doit rester verte.
- Le vérificateur, avec `--base`.
- Un clone en CRLF.
- L'absence de nom interdit.

## 6. Réalisation

Pull request n° 149, un commit (`e264ebe`), branche `tools/installateurs-depot-de-tickets`.

- **Garde** : `garderDepotDeTickets`, dans `tools/installer.mjs`, exportée pour `installer.mjs`. Elle s'applique avant toute écriture, essai compris ; `--liste` et `--retirer` en sont dispensés.
- **Recettes** :
  - installateurs, 19 et 15 tests ;
  - contrat avec Gemini CLI tenu ;
  - générateur, 411 tests et 1 sauté ;
  - recette transverse, 10 sur 10.
- **Modes d'emploi** : le README et les huit modes d'emploi.
- **Vérificateur avec `--base`** : 5 points hors plan, 270 lignes relisibles.

**Hors plan, à ratifier par la fusion (cinq)** :

1. L'essai passe la garde.
2. `--fusionne` passe la garde.
3. Chaque installateur a son message.
4. Un sous-dossier du dépôt de tickets reste permis.
5. Le test du générateur installe dans un dépôt de tickets. C'est un fichier de recette, non transmis, sans version.
