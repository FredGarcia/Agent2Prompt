# Mode d'emploi : mettre à jour Gemini CLI depuis le second ordre

Ce mode d'emploi vaut pour un poste dont Gemini CLI a reçu les skills d'Agent2Prompt avant le passage au troisième ordre. Ce passage s'est ouvert le 24 novembre 2026, avec la pull request n° 71. Il mène cette installation à l'état courant :

- les skills, les agents et les commandes au niveau utilisateur, les mêmes pour chaque application du poste ;
- un dépôt de tickets par application, où Gemini CLI se lance ;
- des dépôts de l'application intègres, qui ne reçoivent que le livrable de chaque ticket.

Il vaut aussi depuis une version intermédiaire : sautez les étapes déjà faites.

Dans les commandes, `<Agent2Prompt>` désigne le chemin de votre clone. `back` et `front` sont les dossiers des dépôts de l'application, et `tickets` celui de leur dépôt de tickets, côte à côte. Lancez chaque commande depuis le dossier qui les contient.

```mermaid
flowchart LR
  E["1. État"] --> C["2. Clone"] --> T["3. Dépôt<br/>de tickets"] --> R["4. Reprise"]
  R --> P["5. Fichiers<br/>du projet"] --> U["6. Skills, agents,<br/>commandes"] --> D["7. Démarrage"]
  D --> S["8. Sortie des dépôts<br/>de l'application"] --> V["9. Vérifier"]
```

## Ce qui a changé depuis le second ordre

| Skill | Second ordre | Aujourd'hui |
|---|---|---|
| `orchestrateur-c7e` | 3.5.3 | 3.13.0 |
| `generateur-skill-ticket` | 1.1.1 | 1.9.3 |
| `scenario-playwright` | 1.6.1 | 1.8.3 |
| `agent-tdd-jira` | 1.3.4 | 1.4.0 |
| `sonarqube` | 1.1.0 | 1.2.0 |
| `java` | 1.1.1 | 1.2.0 |
| `analyse-projet` | 1.0.2 | 1.1.0 |
| `observatoire` | absent | 1.18.1 |
| `agent2dev`, système | 1.1.3 | 1.6.0 |
| `agent2test`, système | 1.3.1 | 1.7.2 |

`angular`, `skill4appli`, `capture-sprint-jira`, `explication-hote-ia` et `agents-paralleles-gitlab` n'ont pas changé de version. Quatre changements vous concernent :

- **Le dépôt de tickets** (orchestrateur 3.12.0). Les dépôts de l'application ne reçoivent que le livrable de chaque ticket. Tout ce qu'écrivent les systèmes va dans un dépôt Git du poste, à côté d'eux, sans dépôt distant, où Gemini CLI se lance.
- **L'acceptable** (orchestrateur 3.11.0, générateur 1.8.0, binôme). Une garde passe avant chaque action à effet extérieur d'un ticket. Le fichier d'invariants du projet épingle son noyau, dans sa section 8.
- **L'observation partagée.** Les systèmes exportent leurs registres, et l'observatoire, nouveau, les relève depuis le clone.
- **Les installateurs** (15 décembre 2026). Au niveau d'un projet, ils n'installent que dans le dépôt de tickets ; ailleurs, ils refusent sans rien écrire.

Ce que chaque version change, skill par skill, et ce qu'il faut en faire : section 10.

## 1. Faire l'état de l'installation

```bash
node <Agent2Prompt>/installer.mjs --liste                                   # niveau utilisateur
node <Agent2Prompt>/tools/installer.mjs --liste --workspace back            # puis --workspace front
node <Agent2Prompt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs liste --workspace back
```

Ces commandes ne font que lire. Leur colonne « installé », ou « workspace », dit « ancienne » pour une version dépassée ; la dernière liste montre les arbres de skills de ticket installés dans un dépôt de l'application.

Agent2Dev, Agent2Test et `tension-dashboard-gitlab-agent` y figurent comme « système à construire, non installable ». Ce n'est pas un écart : aucun des trois ne s'installe dans Gemini CLI. Chacun se construit dans son propre projet, à partir de sa spécification ; Agent2Dev et Agent2Test se mettent à jour par la section 11.

Relevez aussi, dans chaque dépôt de l'application, ce qui vient d'une installation antérieure :

- ce qu'a matérialisé l'IA : `.skills/`, le fichier de démarrage `GEMINI.md`, la commande `.gemini/commands/c7e.toml`, `.geminiignore` ;
- les fichiers des systèmes : `docs/c7e/`, `docs/demandes/`, `docs/sonar/` ;
- les scénarios de `scenario-playwright`, comme `scenarios/`, et le cache `.sonar-local/` de `sonarqube` ;
- les lignes `resultats/`, `jira/` et `.sonar-local/` du `.gitignore`.

## 2. Mettre le clone à jour

```bash
git -C <Agent2Prompt> pull
```

- Node 20 ou plus récent pour les installateurs et les outils, 22.13 ou plus récent pour le binôme ; 26.13.0 recommandé.
- Git, que les gardes du dépôt de tickets appellent.

## 3. Créer le dépôt de tickets

Une fois par application :

```bash
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer --projet tickets --application back=back --application front=front
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs verifier --projet tickets
```

`creer` écrit `docs/c7e/depots.json` et règle `.gemini/settings.json` : lancé dans le dépôt de tickets, Gemini CLI lit aussi les dépôts de l'application. Rien n'est commité, et aucun dépôt de l'application ne change.

Tant que le back suit les fichiers de l'orchestrateur, `verifier` répond par un écart : « le dépôt de l'application « back » suit ou porte N fichiers des systèmes… ». L'étape suivante le lève.

## 4. Reprendre les fichiers des systèmes

Pour chaque dépôt de l'application qui suit `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`, sur sa branche d'intégration, tout commité :

```bash
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet tickets --depuis back --essai
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet tickets --depuis back
```

La reprise recopie ces fichiers dans le dépôt de tickets et les y commite. Elle ne change rien au dépôt de l'application et liste ce qu'il faut en retirer, par exemple `docs/c7e/`. Ce retrait est votre commit :

```bash
git -C back rm -r docs/c7e
git -C back commit -m "Fichiers des systèmes repris au dépôt de tickets"
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs verifier --projet tickets
```

`verifier` répond alors « dépôt de tickets conforme ». Poussez le commit du back selon les règles de l'équipe ; le dépôt de tickets, lui, ne se pousse jamais.

Une installation de second ordre n'a ni journal d'enveloppes ni sel : les exports sont venus avec l'orchestrateur 3.7.0 et le générateur 1.3.0. La reprise ne recopie que les fichiers.

## 5. Mettre à jour les fichiers du projet

**La section 8 du fichier d'invariants du projet.** Elle épingle le noyau de l'acceptable. Sans elle, l'orchestrateur arrête chaque session à sa vérification, et le générateur refuse de générer. Recopiez-la du modèle courant à la fin de votre copie, puis vérifiez :

```bash
{ printf '\n'; sed -n '/^## 8\. Acceptable/,$p' <Agent2Prompt>/specs/orchestrateur-c7e/meso-contrats.md; } >> tickets/docs/c7e/meso-contrats.md
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/acceptable.mjs verifier --projet tickets
git -C tickets add docs/c7e/meso-contrats.md && git -C tickets commit -m "Section 8 de l'acceptable"
```

`acceptable.mjs verifier` répond « acceptable conforme ». Adaptez ensuite ses lieux et ses entrées au projet : mode d'emploi de l'orchestrateur, § 8, « Appliquer l'acceptable ».

**Le reste** ne change pas : le modèle du référentiel des méso-contrats est le même depuis 3.5.3, et les autres sections du fichier d'invariants ne changent que de mots. Ce qu'ajoutent les autres skills : section 10.

## 6. Installer les skills, les agents et les commandes

Au niveau utilisateur, pour toutes les applications du poste :

```bash
node <Agent2Prompt>/installer.mjs
```

Chaque skill de second ordre est mis à jour en place, par exemple « orchestrateur-c7e 3.13.0 : mis à jour (3.5.3 → 3.13.0) » ; l'observatoire et la commande `/scenario:demo` s'installent. Les fichiers ajoutés depuis l'installation, comme `node_modules`, restent.

- **Un skill changé** depuis son installation, ou matérialisé par l'IA sans `integrite.sha256`, reste tel quel. Sa nouvelle version est déposée dans `~/.gemini/agent2prompt/a-fusionner/`, avec la liste des écarts. Une fois la fusion faite à la main, `installer.mjs --fusionne <nom>` en fait la base. `--forcer` prend la nouvelle version telle quelle, après avoir sauvegardé les changements locaux.
- **Les dépendances** de `capture-sprint-jira` et de `scenario-playwright` se réinstallent : relancez `npm ci` dans le dossier de chacun, celui que donne l'installateur sous « À faire ».
- **Un skill installé dans le dépôt de tickets** prime sur celui du niveau utilisateur. N'y installez rien, sauf pour figer une version propre à cette application.

## 7. Placer le démarrage de l'orchestrateur dans le dépôt de tickets

Au niveau utilisateur, l'orchestrateur se charge au choix.

- **Le fichier de démarrage** passe du dépôt de l'application à la racine du dépôt de tickets : `GEMINI.md`, le menu du mode d'emploi de l'orchestrateur, § 5.1. Ajoutez-y, depuis 3.11.0, le chemin des outils de l'orchestrateur, que l'IA lance pour la garde de l'acceptable et le kit dev :

  ```markdown
  Outils de l'orchestrateur : <Agent2Prompt>/specs/orchestrateur-c7e/outils/
  ```

- **La commande `/c7e`** passe au niveau utilisateur, avec les skills : `~/.gemini/commands/c7e.toml`. Son texte n'a pas changé depuis 3.5.3 (mode d'emploi de l'orchestrateur, § 5.2) ; ses chemins `docs/c7e/…` sont ceux du dépôt de tickets, où Gemini CLI se lance.
- **Le chargement permanent** demande le skill dans `.skills/orchestrateur-c7e/` du dépôt de tickets, et un fichier de démarrage qui l'importe : mode d'emploi de l'orchestrateur, § 4.

```bash
mv back/GEMINI.md tickets/GEMINI.md
mkdir -p ~/.gemini/commands && mv back/.gemini/commands/c7e.toml ~/.gemini/commands/c7e.toml
git -C tickets add GEMINI.md && git -C tickets commit -m "Fichier de démarrage"
```

## 8. Sortir l'ancienne installation des dépôts de l'application

Depuis le 15 décembre 2026, les installateurs refusent d'installer dans un dépôt de l'application, mais `--liste` et `--retirer` s'y lancent toujours.

**Les arbres de skills de ticket** :

- **Un arbre produit avant le générateur 1.9.0**, de second ordre ou non, ne se réinstalle pas depuis la copie de ses transmissions. L'installateur de l'arbre refuse ses copies, qui ne sont plus celles du générateur : « copie altérée », « source introuvable ». C'est vrai aussi de `--forcer`.
- **Retirez-le** du dépôt de l'application sans archive, ce qui n'y écrit rien :

  ```bash
  node <Agent2Prompt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs retirer <clé> --sans-archive --workspace back
  ```

- **Un ticket encore ouvert** se génère à nouveau depuis le dépôt de tickets, à partir de ses documents repris : mode d'emploi du générateur.

**Les skills des installateurs**, pour chaque dépôt de l'application, après les arbres, dont les skills sortent avec eux :

```bash
node <Agent2Prompt>/tools/installer.mjs --retirer --tous --workspace back    # ce qu'a installé tools/installer.mjs
node <Agent2Prompt>/installer.mjs --retirer --workspace back                 # ce qu'a installé installer.mjs --workspace
```

Chaque skill sort, avec ses lignes de `.git/info/exclude` et de `.geminiignore`. Un skill changé depuis son installation reste : `--forcer` le retire.

**Les scénarios de `scenario-playwright`** vont au dépôt de tickets, avec leurs résultats. `resultats/` et `jira/` passent au `.gitignore` du dépôt de tickets :

```bash
mkdir -p tickets/scenarios && cp -R back/scenarios/. tickets/scenarios/
printf 'resultats/\njira/\n' >> tickets/.gitignore
git -C tickets add scenarios .gitignore && git -C tickets commit -m "Scénarios repris"
git -C back rm -r scenarios
```

**À la main**, dans chaque dépôt de l'application :

- le cache `.sonar-local/` de `sonarqube`, que 1.2.0 ne crée plus ;
- ce qu'a matérialisé l'IA, `.skills/` et ce qui reste de `.gemini/`, et leurs lignes de `.git/info/exclude` et de `.geminiignore`, puis `.geminiignore` s'il ne garde rien ;
- les lignes `resultats/`, `jira/` et `.sonar-local/` du `.gitignore`.

Puis commitez :

```bash
git -C back commit -am "Installation antérieure retirée"
git -C back status --porcelain
```

`git status --porcelain` ne doit plus rien afficher.

## 9. Recharger Gemini CLI et vérifier

Lancez `gemini` à la racine du dépôt de tickets. Si la confiance des dossiers est activée, ce dossier doit être de confiance. Dans une session déjà ouverte : `/skills reload`, `/agents reload`, `/commands reload` et `/memory reload`.

| Vérification | Résultat attendu |
|---|---|
| `depot-tickets.mjs verifier --projet tickets` | « dépôt de tickets conforme », sans fichier des systèmes dans les dépôts de l'application |
| `acceptable.mjs verifier --projet tickets` | « acceptable conforme » |
| `installer.mjs --liste` | chaque skill à la version du dépôt, aucune « ancienne » |
| `tools/installer.mjs --liste --workspace back` | aucun skill dans la colonne « workspace » |
| `git -C back status --porcelain`, puis front | rien |
| `/skills list`, `/commands list`, `/memory show` dans Gemini CLI | les skills, la commande `c7e`, le menu du fichier de démarrage |

Ensuite, les exports et l'observatoire, depuis le dépôt de tickets, jusqu'à la ligne « Instances lues » : [mode d'emploi de la mise en service](../mise-en-service/mode-emploi.md).

## 10. Ce que chaque version change, skill par skill

| Skill | Ce qui change, depuis le second ordre | À faire |
|---|---|---|
| `orchestrateur-c7e`, 3.5.3 → 3.13.0 | Export des registres vers le socle d'observation (3.7.0), au journal `docs/c7e/observations-orchestrateur-c7e.jsonl`, sous un sel tenu hors de Git, créés au premier export. Campagne de mesure de la valeur, `docs/c7e/campagnes/` (3.9.0), facultative. Acceptable : section 8 du fichier d'invariants, garde avant chaque action, kit dev au registre `docs/c7e/registre-kits.md`, chemin des outils au fichier de démarrage (3.11.0). Dépôt de tickets, `docs/c7e/depots.json`, reprise (3.12.0). Budget de contexte du ticket, réglé sur le poste par `--budget` ou `C7E_BUDGET_TICKET`, sans rien écrire (3.13.0). | Étapes 3, 4, 5 et 7. |
| `generateur-skill-ticket`, 1.1.1 → 1.9.3 | Export du champ et du registre d'apprentissage, sous le sel de l'orchestrateur (1.3.0). Acceptable des arbres et kits dev et démo, sur la section 8 (1.8.0). Tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets, un kit dev par dépôt de l'application, remise multi-dépôts à Agent2Test (1.9.0). | Étape 8, les arbres ; un ticket ouvert se génère à nouveau. |
| `scenario-playwright`, 1.6.1 → 1.8.3 | Démo d'un arbre de skills de ticket, `/scenario:demo` (1.7.0). Chaque commande qui écrit vérifie d'abord le dépôt de tickets et s'arrête sur un écart, code 2 ; les tests exportés vont au seul dossier de tests d'un dépôt de l'application (1.8.0). | Étape 8, les scénarios ; `npm ci` (étape 6). |
| `agent-tdd-jira`, 1.3.4 → 1.4.0 | Le plan, le suivi et les fichiers de travail d'une demande vont au dépôt de tickets, `docs/demandes/<CLÉ>/`, versionnés. Plus dans `travail/` d'un worktree. Les scripts se lancent depuis la racine du dépôt de tickets, et la remise nomme chaque dépôt à son commit. | Le dossier de travail d'une demande en cours va à `docs/demandes/<CLÉ>/travail/` du dépôt de tickets, commité. |
| `sonarqube`, 1.1.0 → 1.2.0 | Fichiers de travail au dépôt de tickets, `docs/demandes/<CLÉ>/sonar/` ; gouvernance et correspondances, `docs/sonar/`. Le pilote se lance depuis le dépôt de tickets, `--racine` et `--travail` ; plus de `.sonar-local/`. | Étape 8, `.sonar-local/` et sa ligne du `.gitignore`. |
| `java`, 1.1.1 → 1.2.0 | Chaque revue remet son annexe `revue.json`, où se consigne votre décision sur chaque constat ; la revue suivante du même périmètre la lit. | Rien ; donnez l'annexe précédente à la revue suivante. |
| `analyse-projet`, 1.0.2 → 1.1.0 | Comparaison de deux analyses, `outils/delta.mjs`, dans le clone. | Rien ; niveau utilisateur seul. |
| `observatoire`, nouveau, 1.18.1 | Relève les exports des systèmes depuis le clone, confronte, propose ; niveau utilisateur seul, installé à l'étape 6. | Inscrire le dépôt de tickets : son mode d'emploi. |
| `agent2dev`, 1.1.3 → 1.6.0 ; `agent2test`, 1.3.1 → 1.7.2 | Systèmes construits dans leur propre projet. | Section 11. |

## 11. Agent2Dev et Agent2Test

Ces deux systèmes ne s'installent pas dans Gemini CLI. Chacun se construit dans son propre projet, à partir de sa spécification, que l'IA matérialise dans `spec/`, et se met à jour par une nouvelle transmission. Faites-le après les étapes 1 à 9 : depuis leurs dernières versions, ils écrivent au dépôt de tickets.

### 11.1 Ce que la mise à jour change

| Version | Agent2Dev | Agent2Test |
|---|---|---|
| Acceptable partagé (D26) | 1.2.0, 1.3.0 : la constitution, en 2.0.0, porte le champ `acceptable`, qui épingle le noyau du socle de l'acceptable et en reprend chaque entrée ; le démarrage vérifie son empreinte ; chaque garde cite sa règle | 1.4.0, 1.5.0 : de même, et la constitution porte enfin ses intentions refusées, `hors-test` compris |
| Rubriques datées | 1.3.1, 1.4.1, 1.4.2 : `acceptable`, `kits` et `points` du livrable, en JSON, pour l'export du binôme | 1.5.1, 1.6.1 : `acceptable` et `kits` du journal de tests |
| Kits (D27) | 1.4.0 : le patch d'un scénario devient son kit dev, confronté avant V4 au noyau et à la constitution | 1.6.0 : les prérequis de données des scénarios forment le kit test de la campagne, avec leur nettoyage |
| Socle de l'acceptable 1.2.0 | 1.4.3 : constitution d'exemple 2.1.1 | 1.6.2 : constitution d'exemple 2.1.1 |
| Révision de la constitution dans l'instance (D28) | 1.5.0 : `npm run constitution:publier` la compare à la dernière publiée et la classe | 1.7.0 : de même |
| Méthode et références | 1.5.1 : méthode `agent-tdd-jira` 1.3.12, constitution d'exemple 2.1.3 | 1.7.1 : référence à `agent-tdd-jira` 1.3.12 |
| Dépôt de tickets | 1.6.0, D29 : fichiers de travail au dépôt de tickets, `docs/demandes/<CLÉ>/travail/`, dans les deux modes ; vérification du dépôt de tickets avant la première écriture | 1.7.2 : la remise multi-dépôts, `agent2test.remise/2` : le dépôt de tickets, où se lit le plan, et chaque dépôt de l'application à son commit |

### 11.2 Mettre Agent2Dev à jour

1. Dans le dépôt d'Agent2Dev, sur une branche neuve, ouvrez l'IA à la racine et collez [`transmissions/agent2dev-1.6.0.md`](../../transmissions/agent2dev-1.6.0.md). Son étape 0 remplace `spec/` à l'identique et vérifie chaque fichier.
2. Donnez-lui [`transmissions/agent-tdd-jira-1.4.0.md`](../../transmissions/agent-tdd-jira-1.4.0.md). Elle la place telle quelle dans `test/fixtures/methode/`, à la place de celle de 1.3.4 : c'est la méthode qu'Agent2Dev charge, vérifiée par ses empreintes.
3. Demandez-lui un plan pour l'écart de 1.1.3 à 1.6.0, d'après le journal de révision de `spec/SKILL.md` et la table ci-dessus. Rien ne s'écrit avant votre validation.
4. Elle le met en œuvre par lots, chacun testé en simulation et sans réseau, chacun clos par votre validation, comme à la construction (mode d'emploi d'Agent2Dev, § 2).
5. Montez la constitution de votre instance en 2.x, à partir de celle d'exemple, avec le champ `acceptable`. Publiez-la ensuite par `npm run constitution:publier`, qui la classe : première publication, neutre, renforcement ou relâchement. Un relâchement passe d'abord l'examen d'un observateur sur un autre modèle (mode d'emploi d'Agent2Dev, § 5).
6. Rejouez sa recette contre les critères d'acceptation globaux. Il travaille ensuite depuis le dépôt de tickets, ses fichiers de travail dans `docs/demandes/<CLÉ>/travail/`.

### 11.3 Mettre Agent2Test à jour

1. Dans le projet `agent2test/`, hors des dépôts de l'application, sur une branche neuve, ouvrez l'IA à la racine et collez [`transmissions/agent2test-1.7.2.md`](../../transmissions/agent2test-1.7.2.md). Son étape 0 remplace `spec/` à l'identique.
2. Demandez-lui un plan pour l'écart de 1.3.1 à 1.7.2, d'après le journal de révision de `spec/SKILL.md` et la table ci-dessus ; validez-le.
3. Elle le met en œuvre par lots, chacun testé en simulation et sans réseau, chacun clos par votre validation (mode d'emploi d'Agent2Test, § 2).
4. Montez la constitution en 2.x avec le champ `acceptable`, puis publiez-la par `npm run constitution:publier` (mode d'emploi d'Agent2Test, § 5).
5. Rejouez sa recette. Elle lit désormais la remise `agent2test.remise/2` : le dépôt de tickets et chaque dépôt de l'application, chacun à son commit. Playwright 1.63 ou plus récent.

Les écarts que l'IA relève sur une spécification pendant la mise à jour se ratifient dans Agent2Prompt (`EVOLUTION.md`, § 5). Leurs exports, depuis le dépôt de tickets : mode d'emploi de l'observatoire.

## 12. Dépannage

| Message | Cause | Action |
|---|---|---|
| « … n'est pas dans un dépôt de tickets conforme » | un installateur lancé dans un dépôt de l'application, ou hors de Git | lancez-le depuis le dépôt de tickets, ou au niveau utilisateur : `--utilisateur`, ou `installer.mjs` sans `--workspace` |
| « le dépôt de l'application … suit ou porte N fichier(s) des systèmes » | reprise pas faite, ou retrait pas commité | étape 4 |
| « acceptable non conforme : docs/c7e/meso-contrats.md : un seul bloc orchestrateur.acceptable/1 attendu… » | section 8 absente | étape 5 |
| « copie altérée », « source introuvable » à l'installation d'un arbre | arbre produit avant le générateur 1.9.0 | étape 8 : retrait sans archive, puis nouvelle génération d'un ticket ouvert |
| « … gardé », version déposée dans `a-fusionner/` | skill changé, ou sans `integrite.sha256` | fusion à la main, puis `--fusionne <nom>` ; ou `--forcer` |
| « système à construire, non installable » dans une liste, ou « … décrit un système à construire, pas un skill » | Agent2Dev, Agent2Test ou `tension-dashboard-gitlab-agent`, que les installateurs écartent | rien à installer : section 11 pour Agent2Dev et Agent2Test, son mode d'emploi pour `tension-dashboard-gitlab-agent` |
| Gemini CLI ne voit pas un skill | session ouverte avant la mise à jour, ou dossier sans confiance | `/skills reload` ; confiance du dossier |
