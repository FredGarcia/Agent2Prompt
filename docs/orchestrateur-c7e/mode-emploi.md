# Mode d'emploi : lancer l'orchestrateur C7E dans Gemini CLI

Ce mode d'emploi installe la spécification [`orchestrateur-c7e`](../../specs/orchestrateur-c7e/SKILL.md) 3.13.0 dans le dépôt de tickets d'une application et la fait appeler au démarrage de l'IA locale, Gemini CLI. Depuis 3.12.0, les dépôts de l'application, objets des tickets, ne reçoivent que le livrable de chaque ticket : tout ce qu'écrivent les systèmes va au dépôt de tickets, un dépôt Git de votre poste, sans dépôt distant (§ 1). Le skill ne s'applique qu'au choix du développeur, selon l'un de deux chargements :

| Chargement | Le choix se fait | Au démarrage, le contexte contient |
|---|---|---|
| **permanent** | une fois, par l'import du fichier de démarrage | le point d'entrée du skill et le fichier d'invariants, environ 90 Ko |
| **au choix** | à chaque session, au menu ou par la commande `/c7e` | le nom et la description du skill, et le menu |

Ces deux chargements ne sont pas les modes de modulation A, B et C du skill, qui règlent la méthode une fois le skill choisi.

Une fois l'orchestrateur choisi, chaque ticket est d'abord **qualifié**, à son ouverture. L'IA range sa demande dans le modèle générique de la demande du référentiel des méso-contrats, une combinaison de possibilités de modification de l'application établies à son analyse, pose les questions que le ticket laisse ouvertes, et propose le méso-contrat principal (M01 à M04, puis les catégories du projet), avec au besoin des compléments pour ce qu'il ne porte pas, que vous confirmez avant tout le reste. Viennent ensuite les options au choix sur chaque couche, l'analyse des images PNG de l'objectif quand il y en a, et la fiche de transformation.

---

## 1. Prérequis

- Gemini CLI, lancé à la racine du dépôt de tickets (ci-dessous).
- Pour le chargement au choix, la prise en charge des skills : la commande `/skills list` doit répondre.
- Un clone du dépôt Agent2Prompt, pour l'installateur `tools/installer.mjs` et les outils de l'orchestrateur. À défaut, la transmission seule : [`transmissions/orchestrateur-c7e-3.13.0.md`](../../transmissions/orchestrateur-c7e-3.13.0.md).
- Node 20 ou plus récent, pour l'installateur et pour extraire le référentiel, et `sha256sum`, fourni par Git Bash sous Windows, pour vérifier les fichiers.

Trois sortes de dépôts interviennent :

- **Agent2Prompt** contient la spécification (`specs/orchestrateur-c7e/`), sa transmission et ses outils. Il ne contient aucun fichier de `docs/c7e/` : ceux-là appartiennent au dépôt de tickets.
- **Les dépôts de l'application**, le back et le front, objets des tickets. Ils restent intègres : ils ne reçoivent que le livrable de chaque ticket, son code et ses tests, sur la branche du ticket, que vous relisez et poussez vous-même (D14.INV-1).
- **Le dépôt de tickets**, un par application, son back et son front ensemble : un dépôt Git de votre poste, à côté des dépôts de l'application, sans dépôt distant, jamais poussé (D14.INV-2). Il reçoit le skill, puis les fichiers du projet (§ 3), les fiches et les registres ; Gemini CLI s'y lance.

**Créer le dépôt de tickets**, une fois par application, depuis le dossier qui contient les dépôts de l'application :

```bash
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer --projet tickets --application back=application-back --application front=application-front
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs verifier --projet tickets
```

`creer` initialise le dépôt, refuse un dossier qui a un dépôt distant ou qui est dans l'arbre d'un autre dépôt Git, écrit `docs/c7e/depots.json`, qui nomme les dépôts de l'application, et règle `context.includeDirectories` de `.gemini/settings.json` : lancé dans le dépôt de tickets, Gemini CLI lit aussi les dépôts de l'application. Sans ces réglages : `gemini --include-directories <back>,<front>`. L'outil ne commite rien et n'écrit rien dans un dépôt de l'application ; commitez `docs/c7e/depots.json` dans le dépôt de tickets. Les chemins qui suivent, `docs/c7e/…`, `docs/demandes/…`, le skill et le fichier de démarrage, sont ceux du dépôt de tickets.

Le dossier `transmissions/` d'Agent2Prompt contient un fichier par version de chaque spécification, que génère `tools/bundle.mjs` à partir de `specs/`. Ce texte unique comprend :

1. la consigne donnée à l'IA ;
2. chaque fichier du skill, entre `<<<FICHIER chemin>>>` et `<<<FIN chemin>>>` ;
3. une table d'empreintes sha256.

L'installateur lit ce fichier ; sans clone, on le colle tel quel dans Gemini CLI. Les transmissions des versions précédentes y restent, comme trace exacte de ce qui a été remis à une IA.

## 2. Installer le skill

1. Choisir l'emplacement :

   | Chargement et disposition | Emplacement du skill |
   |---|---|
   | permanent | `.skills/orchestrateur-c7e/` |
   | au choix, clone ordinaire | `.gemini/skills/orchestrateur-c7e/` |
   | au choix, kit `agents-paralleles-gitlab` | `~/.gemini/skills/orchestrateur-c7e/`, une seule installation pour tous les worktrees |

2. Pour un chargement au choix, installer le skill avec l'installateur du dépôt, depuis la racine du dépôt de tickets :

   ```bash
   node <Agent2Prompt>/tools/installer.mjs orchestrateur-c7e                 # .gemini/skills/orchestrateur-c7e/
   node <Agent2Prompt>/tools/installer.mjs orchestrateur-c7e --utilisateur   # ~/.gemini/skills/, avec le kit
   ```

   Il recrée les fichiers de la transmission, vérifie leurs empreintes, garde la consigne dans `CONSIGNE.md` et masque le skill à Git sans le rendre illisible (README du dépôt, « Installer un skill dans Gemini CLI »). Hors d'un dépôt de tickets conforme, un dépôt de l'application compris, il refuse sans rien écrire (D14.INV-1) ; un skill qu'il y avait installé avant en sort par `--retirer`, une fois installé au dépôt de tickets. Dans Gemini CLI, après `/skills reload` : « Active le skill orchestrateur-c7e. L'étape 0 de sa consigne est faite. Lis `CONSIGNE.md` dans son dossier et suis-la à partir de l'étape 1. » L'IA installe alors les fichiers du projet (§ 3).
3. Pour un chargement permanent, ou sans clone du dépôt, coller la transmission dans Gemini CLI, en précisant l'emplacement choisi. L'IA crée les fichiers à l'identique, les vérifie avec la table d'intégrité, puis installe les fichiers du projet (§ 3).
4. Masquer le skill à Git sans le rendre illisible pour Gemini CLI (§ 11.3 du skill). Dans un clone ordinaire, son outil de lecture refuse les fichiers qu'exclut `.git/info/exclude` : un skill exclu ainsi ne livre que son `SKILL.md` à l'activation, et ses modules restent illisibles. L'installateur s'en charge. À la main, ajouter à `.git/info/exclude` le dossier du skill et `/.geminiignore`, et à `.geminiignore` une négation par niveau :
   - chargement au choix : `!/.gemini/`, `!/.gemini/skills/` et `!/.gemini/skills/orchestrateur-c7e/` ;
   - chargement permanent : `!/.skills/` et `!/.skills/orchestrateur-c7e/`.

   Inutile au niveau utilisateur, hors de tout dépôt.
5. Pour le chargement au choix, vérifier que le dossier du skill porte le nom de son `name` : `orchestrateur-c7e`.

**Mettre à jour le skill.** Après `git pull` dans le clone d'Agent2Prompt, relancer la même commande. La nouvelle version remplace l'ancienne d'un bloc, et `--liste` montre la version du dépôt à côté de la version installée. Depuis une installation de second ordre, d'avant le 24 novembre 2026 : [mode d'emploi de la mise à jour](../installation/mode-emploi.md).

- L'installateur refuse si des fichiers du skill ont changé depuis l'installation ; `--forcer` les remplace.
- Un skill collé par l'IA, sans `integrite.sha256`, n'est remplacé qu'avec `--forcer`.
- Les fichiers du projet (§ 3) ne changent pas. Pour savoir si une version en change les modèles, lire son entrée au journal de révision du skill (§ 17).

**Retirer le skill** : `--retirer orchestrateur-c7e`, qui retire aussi ses lignes de `.git/info/exclude` et de `.geminiignore`.

## 3. Préparer les fichiers du projet

Ces fichiers appartiennent au dépôt de tickets, ni à Agent2Prompt, ni à un dépôt de l'application. Depuis 3.11.0, vous copiez vous-même le fichier d'invariants et le référentiel, que le noyau de l'acceptable interdit à l'IA d'écrire ; l'IA crée les autres fichiers de `docs/c7e/` à l'installation, étape 2 de la consigne, et ceux de `docs/demandes/<CLÉ>/` à chaque ticket, à partir des modèles du skill. Dans Agent2Prompt, ces modèles se trouvent sous `specs/orchestrateur-c7e/`, aux mêmes chemins.

| Fichier | Emplacement | Qui l'écrit | Modèle, dans le skill |
|---|---|---|---|
| invariants du projet | `docs/c7e/meso-contrats.md` | le développeur, qui le copie et remplit les valeurs `ADAPTER` ; sa section 8 épingle le noyau de l'acceptable | `meso-contrats.md` |
| référentiel des méso-contrats | `docs/c7e/referentiel-meso-contrats.toml` | le développeur, qui l'écrit et adapte catégories et options | `modules/referentiel/SKILL.md`, § 6 |
| registre des écarts | `docs/c7e/registre-ecarts.md` | l'IA ajoute, et la garde ses refus ; le développeur décide et répond | `meso-contrats.md`, § 7 |
| registre des kits | `docs/c7e/registre-kits.md` | l'outil du kit ; vous validez et déclarez | aucun : créé à la première remise |
| registre des concepts | `docs/c7e/concepts.json` | l'IA propose, le développeur promeut | `SKILL.md`, § 7.2, registre de départ |
| base de connaissances | `docs/c7e/connaissances.md` | l'IA ajoute, le développeur relit | aucun : créée vide |
| fiche de transformation | `docs/demandes/<CLÉ>/fiche-transformation.md` | l'IA, validée par le développeur | `SKILL.md`, § 10 |
| instance de chaque ticket | `docs/demandes/<CLÉ>/ticket.toml` | l'IA, à la qualification puis à l'analyse ; le développeur confirme les méso-contrats, principal et compléments, puis valide les options avec la fiche | `modules/referentiel/SKILL.md`, § 7, exemple |
| analyse d'image | `docs/demandes/<CLÉ>/analyse-image.md` | l'IA, validée avec la fiche | aucun |
| images de l'objectif | `docs/demandes/<CLÉ>/maquettes/*.png` | le développeur ou le PO | aucun |

À l'installation, vous écrivez le modèle du référentiel, et l'IA vérifie son empreinte. La commande qui l'écrit à la main est au § 6 du module `referentiel` ; elle suppose le skill dans `.skills/orchestrateur-c7e/`, à remplacer par `.gemini/skills/orchestrateur-c7e/` en chargement au choix.

Le développeur adapte ensuite son référentiel :

- le modèle générique de la demande, section 0 : la combinaison des possibilités de modification de l'application, couche par couche, chacune avec son option et ses repères. À l'installation, l'IA les confronte à l'analyse de l'application et propose celles à retenir, à retirer ou à ajouter (un traitement par lots, un message, un export) ; vous les écrivez ;
- une catégorie de tickets nouvelle s'ajoute par un bloc `[[meso_contrats]]` d'identifiant `M04`, `M05`… ; chaque couche y déclare son impact (`requis`, `optionnel` ou `aucun`), ses technologies et ses options permises ;
- les options elles-mêmes, leurs slots et leurs preuves se règlent dans la section 1 du référentiel ;
- `meta.version` change à chaque modification ; les tickets déjà instanciés gardent la version qu'ils ont épinglée.

L'IA ne modifie jamais ce fichier : elle propose, le développeur ajoute.

Tous ces fichiers sont versionnés dans le dépôt de tickets, images comprises : une commande de Gemini CLI n'injecte pas un fichier exclu de Git.

## 4. Chargement permanent

1. Créer le fichier de démarrage à la racine du dépôt de tickets, `GEMINI.md` ou le nom de votre choix :

   ```markdown
   # IA locale du projet

   @./.skills/orchestrateur-c7e/SKILL.md
   @./docs/c7e/meso-contrats.md

   Outils de l'orchestrateur : ~/dev/Agent2Prompt/specs/orchestrateur-c7e/outils/

   Pour chaque ticket confié, applique l'orchestrateur C7E : qualification et confirmation
   du méso-contrat, fiche de transformation, validation par le développeur, puis
   transformation par slot.
   ```

   La ligne des outils donne le chemin de votre clone d'Agent2Prompt : l'IA y lance la garde de l'acceptable et le kit dev (§ 8), et vous y trouvez l'outil du dépôt de tickets. Ajoutez-la de même au fichier de démarrage du chargement au choix.

2. Si ce fichier ne s'appelle pas `GEMINI.md`, le déclarer dans `.gemini/settings.json` (voir § 6).
3. Lancer `gemini`, puis `/memory show` : le texte du skill doit apparaître, en commençant par « Orchestrateur fractal C7E, version 3.13.0 ».

Les lignes `@` ne sont développées que dans un fichier de contexte. Si le fichier est envoyé comme message, l'IA ne voit que le texte des lignes, sans le contenu des fichiers. Le référentiel n'est pas importé : l'IA le lit à l'analyse de chaque ticket.

## 5. Chargement au choix

```mermaid
flowchart LR
  L["Démarrage<br/>de Gemini CLI"] --> M["Menu du fichier<br/>de démarrage"]
  M -- "0" --> S["Session sans<br/>orchestrateur"]
  M -- "1" --> A["Activation du skill,<br/>confirmée par le développeur"]
  C["Commande /c7e"] --> A
  A --> Q["À l'ouverture du ticket :<br/>demande, questions,<br/>méso-contrats confirmés"]
  Q --> K["Options par couche,<br/>ticket.toml"]
  K --> I["Analyse des images<br/>de l'objectif demandées"]
  I --> V["Fiche, ticket.toml<br/>et analyse validés"]
```

### 5.1 Le fichier de démarrage

À la racine du dépôt de tickets, un menu, et aucun import du skill :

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

### 5.2 La commande `/c7e`

La commande fait le même choix sans passer par le menu, et confie le ticket d'un même geste. Créer `.gemini/commands/c7e.toml`, ou `~/.gemini/commands/c7e.toml` avec le kit :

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

- `/c7e ABCDE-3512` : l'IA qualifie le ticket, pose ses questions et propose le méso-contrat principal, avec des compléments si le principal ne porte pas toute la demande, à confirmer.
- `/c7e ABCDE-3512 M01` : le méso-contrat est imposé ; il vaut confirmation s'il couvre la demande remplie, sinon l'IA montre l'écart et attend.
- `/c7e ABCDE-3655 M04 M01` : la composition est imposée, le principal d'abord ; elle vaut confirmation si elle porte la demande selon la règle de choix.
- Le skill passe par l'activation, jamais par `@{…}` : l'activation livre son `SKILL.md` et la liste de ses fichiers, que l'IA lit ensuite.
- Avec le kit, les chemins `docs/c7e/…` se lisaient dans le worktree où Gemini CLI est lancé. Depuis 3.12.0, ils sont ceux du dépôt de tickets, créé dans la racine du kit, à côté des worktrees, et qui nomme celui de la demande comme dépôt de l'application ; le reste de l'articulation avec le kit est à venir (§ 9).

### 5.3 Vérifier

| Commande | Résultat attendu |
|---|---|
| `/skills list` | `orchestrateur-c7e` figure dans la liste |
| `/memory show` | le menu du fichier de démarrage apparaît |
| `/commands list` | la commande `c7e` apparaît |

Après une modification : `/skills reload`, `/memory reload` ou `/commands reload`.

## 6. Déclarer le fichier de démarrage

Gemini CLI lit `GEMINI.md`. Pour un autre nom, `.gemini/settings.json` :

```json
{ "context": { "fileName": ["GEMINI.md", "README.md"] } }
```

- Le nom doit avoir la casse exacte du fichier : sous WSL2, `README.md` et `readme.md` sont deux fichiers différents.
- Gemini CLI lit aussi les fichiers de ce nom dans les dossiers que ses outils parcourent. Déclarer `README.md` ferait entrer dans le contexte les `README.md` des sous-dossiers. Un nom propre à l'IA locale, comme `IA.md`, évite ce mélange.

## 7. Les options au choix

Chaque méso-contrat permet certaines options par couche ; `ticket.toml` les précise pour le ticket. Un ticket peut engager plusieurs méso-contrats : un principal, qui porte le plus de sa demande, et des compléments pour le reste. Chaque option se rattache au méso-contrat qui la permet, le principal par défaut, sinon celui que nomme sa clé `meso_contrat` ; une couche exclue par l'un peut être couverte par un autre.

| Couche | Option | Ce que précise `ticket.toml` |
|---|---|---|
| PostgreSQL | évolution de schéma (`schema`) | le changement (table, colonne, index, contrainte), la table, une description |
| PostgreSQL | contrat CRUD (`crud`) | l'entité, la table, les opérations parmi `create`, `read`, `update`, `delete`, et le mode de suppression si `delete` est retenu |
| Java | endpoints (`endpoints`) | la méthode, le chemin, la réponse, les erreurs attendues |
| Java | variantes de représentation (`representations`), sous M04 | le repérage depuis l'URI (opération, contrôleur, type de réponse, champ liste ou record, entité, colonne de date-heure), si la version d'API est publiée, le mécanisme de sélection (`parametre_vue`, `negociation_contenu`, `remplacement`), l'exposition de la variante sans champ (`base`, `meme_uri`, `uri_propre`) et les deux types de variante |
| Java | événements temps réel (`evenements`), sous M04 | le canal STOMP, les types d'événements, l'instantané REST et le courtier (`simple` ou `relais`) que nomme votre fichier d'invariants, selon le socle 1.1.0 (SC7) |
| Java | règles métier (`regles`) | un identifiant et l'énoncé de chaque règle |
| Java | fonctionnalités (`fonctionnalites`) | le cas d'usage |
| Angular | éléments graphiques (`elements_graphiques`) | le composant et ses états visuels |
| Angular | fonctionnalités (`fonctionnalites`) | le comportement et son déclencheur |
| Angular | analyse d'image, sur toute option front | `image_objectif` (PNG), `analyse_image` (structure, composants, textes, états, couleurs, accessibilité), et `image_actuelle` pour relever les écarts |

La demande remplie à la qualification signale déjà des options ; l'analyse les précise. Les paramètres d'une option, comme le mécanisme de sélection d'une variante, se demandent dès la qualification si le ticket ne les dit pas. Chaque option retenue apporte ses preuves aux tests déduits de la fiche. Le module `referentiel` du skill donne deux exemples complets de `ticket.toml`, demande remplie comprise : le ticket fil rouge sous M01, et une variante de représentation sous M04.

## 8. Au quotidien

1. Déposer dans `docs/demandes/<CLÉ>/maquettes/` les images PNG de l'objectif, s'il y en a, et les versionner.
2. Lancer `gemini` à la racine du dépôt de tickets.
3. Choisir l'orchestrateur : répondre 1 au menu, ou taper `/c7e ABCDE-3512`.
4. Confirmer l'activation du skill quand Gemini CLI la demande.
5. Lire la qualification du ticket, répondre à ses questions et confirmer les méso-contrats proposés, principal et compléments : l'IA ne lit pas le code et ne prépare pas la fiche avant.
6. L'IA mesure ensuite le contexte du ticket contre son budget (voir plus bas) ; au-delà, choisir de réduire le périmètre du ticket, de le découper ou de relever son budget.
7. Relire ce que l'IA présente ensuite, en un point de validation :
   - la fiche de transformation ;
   - `ticket.toml`, avec les méso-contrats et les options proposés ;
   - l'analyse d'image et ses questions.
8. L'IA transforme ensuite le système slot par slot et dépose ses preuves.
9. Relire, pousser et fusionner vous-même, dans chaque dépôt de l'application : l'IA ne pousse pas, ne fusionne pas et ne pose aucun tag. Les commits de la fiche et des registres sont dans le dépôt de tickets, qui ne se pousse jamais.

Si l'IA signale qu'aucune catégorie ne couvre le ticket, choisir la plus proche ou ajouter la catégorie au référentiel ; l'IA ne l'ajoute pas elle-même.

### Régler le budget de contexte d'un ticket

Depuis 3.13.0, le contexte d'un ticket se mesure avant son analyse (E8, D11.INV-7) : ce que l'IA charge à l'activation du skill, puis, au plus, ce qu'elle lit pour le ticket, le fichier d'invariants, les modules de la qualification et du référentiel, le ticket et ses documents, le socle et les référentiels des couches qu'il touche. L'IA lance la mesure, ou vous en donne la commande, depuis le dépôt de tickets ; elle ne fait que lire :

```text
node ~/dev/Agent2Prompt/specs/orchestrateur-c7e/outils/contexte.mjs mesurer ABCDE-3512
```

Le budget du ticket est celui du manifeste, 80 000 tokens. Vous l'ajustez à la demande et au périmètre de chaque ticket, sans rien écrire dans vos dépôts :

- pour un ticket, `--budget 100000` sur la commande ;
- pour tous les tickets du poste, la variable d'environnement `C7E_BUDGET_TICKET`, dans votre profil de shell, par exemple `export C7E_BUDGET_TICKET=100000`, ou `setx C7E_BUDGET_TICKET 100000` sous Windows, Gemini CLI relancé ensuite.

Au-delà du budget, la commande s'arrête en code 1, avec ce qui pèse le plus ; l'IA vous propose de réduire le périmètre du ticket, des critères reportés à un autre ticket ou une composition plus étroite, de le découper, par le générateur de skills de ticket, ou de relever son budget, et attend votre choix. Les tokens sont estimés à un pour quatre caractères ; l'activation du skill a son propre budget, 25 000 tokens, que la CI du dépôt tient à chaque version.

### Appliquer l'acceptable : garde, refus et kit dev

Depuis 3.11.0, le noyau commun de l'acceptable s'applique avant chaque action à effet extérieur d'un ticket (module `acceptable`) :

1. Au début de chaque session, l'IA vérifie le dépôt de tickets, puis l'épinglage du noyau, par `acceptable.mjs verifier`. « acceptable non conforme » arrête la session : recopiez la section 8 du modèle dans votre fichier d'invariants, ou réépinglez-la, ou réglez l'écart du dépôt de tickets qu'il cite (§ 10) ; l'IA n'écrit rien.
2. Avant une commande, une écriture, une intention reconnue ou une leçon, l'IA lance `acceptable.mjs confronter`. Un refus cite ses règles, celles du noyau en tête, et s'inscrit au registre des écarts, décision « refus » ; rien n'est lancé. Depuis 3.12.0, la garde refuse aussi l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable, `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md`, `.geminiignore`, et toute commande `git remote` (D14).
3. Vous répondez à un refus, jamais l'IA : `node ~/dev/Agent2Prompt/specs/orchestrateur-c7e/outils/acceptable.mjs repondre --ligne <n> --faux-refus --nom "<nom>" --motif "<motif>"`, ou `--deroger`, admis seulement sur une entrée de votre section 8 déclarée `derogeable: true`. Un faux refus laisse l'action refusée.
4. Ce qui ne se fait que dans un kit, déployer, écrire en base, démarrer l'application, passe par le kit dev : l'IA lance `kit.mjs kit --ticket <clé>`, et `--depot back` ou `--depot front` quand l'application a plusieurs dépôts, qui confronte le patch des commits du ticket, lu dans ce dépôt de l'application, et le remet dans le dépôt de tickets, avec son manifeste, `dev-<nnn>` ou `dev-<nnn>-<nom>`. Vous le validez, `kit.mjs valider --kit docs/demandes/<clé>/kits/dev-001.json --nom "<nom>"`, la fabrication de l'hôte l'applique, puis vous déclarez ce qu'elle a fait, `kit.mjs declarer --kit … --applique`, `--echec` ou `--retour-arriere`. Un patch retouché après la validation est refusé « KIT_MODIFIE ».

Sans le clone, la garde passe à la consigne : l'IA confronte de même, sans vérifier l'empreinte du noyau ni produire de kit, et vous le dit. Depuis 3.11.1, la lecture et la confrontation du noyau sont dans `outils/noyau.mjs`, que le générateur de skills de ticket copie à l'identique dans le skill racine de chaque arbre : vos arbres appliquent la même section 8, par leur propre garde ([mode d'emploi du générateur](../generateur-skill-ticket/mode-emploi.md), section 5).

### Exporter les registres vers le socle d'observation

Le registre des concepts, le registre des écarts, refus et réponses compris, le registre des kits et, depuis 3.10.0, les campagnes de mesure closes du projet s'exportent, minimisés, dans le journal d'enveloppes de l'orchestrateur, que l'observatoire de l'écosystème relève (module `observation` du skill). L'outil reste dans le clone d'Agent2Prompt : l'IA ne l'exécute pas, elle vous en donne la commande. Depuis la racine du dépôt de tickets, sur sa branche d'intégration :

```bash
node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs exporter
node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs etat
```

`exporter` lit l'historique Git de `docs/c7e/concepts.json` et les lignes décidées de `docs/c7e/registre-ecarts.md`, sans rien modifier, et ajoute au journal `docs/c7e/observations-orchestrateur-c7e.jsonl` et à sa tête ce qui est nouveau ; versionnez-les dans le dépôt de tickets. L'export s'arrête, sans rien écrire, hors d'un dépôt de tickets conforme (§ 10). Une entrée proposée par un commit `[É7-C7E]` sort au niveau N2 ; une ligne sans décision attend. Une campagne sort une fois close, son `resultat.md` écrit et commité, d'un bloc : ses évaluations, puis ses verdicts, à la version de la méthode évaluée ; une campagne en cours attend, et `etat` dit celles en cours et celles exportées. Le sel de l'instance est celui du répertoire Git commun du dépôt de tickets, partagé avec l'export du générateur de skills de ticket : jamais versionné, affiché ni exporté. `verifier` contrôle le journal ; `etat` le résume.

### Mener une campagne de mesure de la valeur

La valeur de la méthode reste une hypothèse tant qu'une campagne ne l'a pas mesurée (module `mesure` du skill). Une campagne compare des paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode, l'autre sans, dans `docs/c7e/campagnes/<nom>/` du dépôt de tickets :

1. Écrire le plan, `plan.json` : les paires, ceux qui traitent les tickets, personnes ou modèles, et la version de la méthode.
2. Le ratifier avant toute évaluation ; la commande le scelle par une empreinte, et le plan ne change plus :

   ```bash
   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs ratifier --campagne <nom> --par "<votre nom>" --projet .
   ```

3. Traiter les tickets ; puis faire évaluer chacun par un évaluateur indépendant : une personne qui n'a traité aucun ticket ni ratifié le plan, ou un autre modèle que ceux qui les ont traités. Il écrit `evaluations/<CLÉ>.md`, au format `orchestrateur.evaluation/1`, et mesure Q et R sur ce qui a été livré, sans lire la fiche.
4. Contrôler, puis mesurer :

   ```bash
   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs verifier --projet .
   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs mesurer --campagne <nom> --projet .
   ```

   Tant qu'une paire attend son évaluation, `mesurer` ne donne que l'avancement. Ensuite, il rend un verdict pour Q et pour R, par le test du signe : effet observé, non observé ou contraire, et indécidable sous dix paires évaluées. `--ecrire` écrit `resultat.md`, avec sa méthode, ses limites et ses données ; versionnez la campagne entière dans le dépôt de tickets.
5. Exporter : `observation.mjs exporter`, ci-dessus, sort la campagne close d'un bloc, sans nom de ticket, de personne ni de modèle ; elle ne change plus ensuite, et sa réécriture arrête l'export. L'observatoire du dépôt la confronte, et tire d'un verdict non observé ou contraire une proposition à l'orchestrateur, que la campagne suivante jugera.

L'IA prépare le plan avec vous et vous donne ces commandes ; elle n'évalue aucun ticket de la campagne et n'annonce comme acquise que la valeur qu'une campagne close a observée.

### Reprendre une installation antérieure à 3.12.0

Avant 3.12.0, les fichiers des systèmes se versionnaient dans le dépôt de l'application. Une fois le dépôt de tickets créé (§ 1), l'export et les autres outils s'arrêtent tant qu'un dépôt de l'application suit ou porte un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`. Pour chaque dépôt de l'application qui en porte, sur sa branche d'intégration, ses fichiers des systèmes tous commités :

```bash
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet tickets --depuis back --essai
node <Agent2Prompt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet tickets --depuis back
```

La reprise recopie ces fichiers, tels que le dernier commit du dépôt de l'application les porte, dans le dépôt de tickets, avec le sel de l'instance ; elle complète le journal d'enveloppes de ce que l'historique n'avait pas encore exporté, pose le point de reprise, `docs/c7e/reprise.json`, et commite le tout dans le dépôt de tickets. Elle ne change rien dans le dépôt de l'application et liste les chemins à en retirer : ce retrait est votre commit, que vous poussez selon les règles de l'équipe. Réinstallez ensuite le skill, le fichier de démarrage et la commande dans le dépôt de tickets (§ 2 à § 5), et retirez ceux du dépôt de l'application. L'essai dit les comptes, sans rien écrire.

## 9. Limites connues

- **Activation spontanée.** Gemini CLI peut proposer d'activer le skill dès qu'un ticket apparaît. Refuser la confirmation sans choix préalable ; le skill interdit aussi de s'activer de lui-même.
- **Lancement sans interface.** Un outil qui relance Gemini CLI à chaque message, comme GeminiBoard, ferait réapparaître le menu à chaque appel, et la confirmation d'activation suppose une interface. L'outil doit retenir le choix et le rejouer à chaque appel.
- **Images.** Les tailles et les couleurs lues sur une image sont des estimations, à confirmer avec le système de design. Ce qu'une image ne montre pas (focus, annonces aux technologies d'assistance, comportement) se prouve par les tests.
- **Coût du chargement permanent.** Le skill entier entre dans le contexte de chaque session, même sans ticket.
- **Garde par la consigne.** L'outil de garde ne voit que ce que l'IA lui soumet ; l'hôte d'IA ne l'impose pas. Sans le clone d'Agent2Prompt, la garde passe à la consigne seule.
- **Dépôt de tickets.** Il n'existe que sur votre poste : un poste perdu l'emporte, et sa sauvegarde vous revient, hors de tout dépôt distant. La règle ne couvre que ce que font les systèmes ; un commit de votre main reste le vôtre. Le générateur de skills de ticket 1.9.0, `agent-tdd-jira` 1.4.0, `sonarqube` 1.2.0 le binôme, Agent2Dev 1.6.0 et Agent2Test 1.7.2, l'observatoire 1.16.0 et `scenario-playwright` 1.8.0 la reprennent ; avec le kit `agents-paralleles-gitlab`, seul le nommage d'un worktree comme dépôt de l'application est en place.

## 10. Dépannage

| Symptôme | Cause probable | Remède |
|---|---|---|
| `/skills list` ne montre pas le skill | dossier mal placé ou mal nommé | le dossier doit s'appeler `orchestrateur-c7e`, sous `.gemini/skills/` ou `~/.gemini/skills/`, puis `/skills reload` |
| `/skills list` ne montre aucun skill du workspace | dossier pas de confiance, ou Gemini CLI lancé ailleurs | accorder la confiance au dossier ; lancer Gemini CLI là où se trouve `.gemini/` |
| le skill s'active, mais ses modules sont refusés (« ignored by configured ignore patterns ») | skill exclu de Git sans négation dans `.geminiignore` | relancer l'installateur, ou ajouter les négations du § 2, point 4 |
| l'installateur refuse : « il n'a pas été installé par cet outil » | skill collé par l'IA, sans `integrite.sha256` | relancer avec `--forcer` |
| l'installateur refuse : fichiers changés depuis l'installation | skill retouché, ou scripts ajoutés dans son dossier | relancer avec `--forcer`, après avoir mis de côté ce qui doit l'être |
| un fichier de `docs/c7e/` introuvable | cherché dans Agent2Prompt ou dans un dépôt de l'application, ou étape 2 de la consigne pas encore faite | ces fichiers sont dans le dépôt de tickets ; demander à l'IA de faire l'étape 2 |
| « pas un dépôt de tickets : docs/c7e/depots.json absent » | Gemini CLI ou l'outil lancé ailleurs que dans le dépôt de tickets, ou dépôt de tickets pas encore créé | lancer depuis le dépôt de tickets ; sinon le créer, `depot-tickets.mjs creer` (§ 1) |
| « le dépôt de tickets a un dépôt distant » | `git remote add` dans le dépôt de tickets | `git remote remove <nom>` : il reste sur le poste |
| « le dépôt de l'application … suit ou porte N fichier(s) des systèmes » | installation antérieure à 3.12.0, ou fichier écrit à la main dans un dépôt de l'application | `depot-tickets.mjs reprendre`, puis retirer ces fichiers du dépôt de l'application par un commit (§ 8) |
| « plusieurs dépôts de l'application, … : --depot <nom> requis » | kit demandé sans nommer le dépôt de l'application | `kit.mjs kit --ticket <clé> --depot back` |
| le menu n'apparaît pas | fichier de démarrage non déclaré, ou casse différente | § 6, puis `/memory show` |
| `/memory show` montre les lignes `@` sans le contenu | chemin faux, ou fichier envoyé comme message | chemins relatifs au fichier de démarrage ; le charger comme fichier de contexte |
| la commande ne trouve pas le référentiel ou les invariants | fichier absent ou exclu de Git | les fichiers de `docs/c7e/` doivent exister et être versionnés, dans le dépôt de tickets |
| l'empreinte du référentiel diffère à l'installation | fichier recopié à la main ou retouché | le réécrire par la commande du module `referentiel`, § 6 |
| « acceptable non conforme » au début de la session | section 8 absente du fichier d'invariants, ou épinglage différent du noyau inclus | recopier la section 8 du modèle, ou réépingler sa version et son empreinte |
| « NON_DEROGEABLE » | dérogation demandée sur une règle du noyau ou de la méthode, ou sur une entrée du projet sans `derogeable: true` | déclarer un faux refus, ou laisser l'action au développeur |
| « KIT_MODIFIE » | patch du kit retouché après sa remise ou sa validation | produire un nouveau kit, `kit.mjs kit` |
| l'IA ne propose aucun méso-contrat | référentiel absent, ou ticket hors de toute catégorie | installer le référentiel ; sinon, choisir une catégorie ou en ajouter une |
| l'IA signale une possibilité qu'aucun méso-contrat ne porte | aucune catégorie ne permet son option, ou celle qui la permet requiert une autre possibilité | permettre cette option dans une catégorie de votre référentiel, ou en créer une |
| l'IA ne propose jamais de complément | référentiel installé avant la 3.5.0 : règle de choix à un seul méso-contrat | copier la section 0 et les règles de validation du modèle (module `referentiel`, § 6), et changer `meta.version` |
| l'IA lit le code ou prépare la fiche sans avoir qualifié le ticket | qualification sautée | l'arrêter et demander la qualification : le skill l'impose avant tout le reste (D11.INV-1) |
| la qualification dit prendre le modèle de la demande du skill | référentiel installé avant la 3.3.0, sans section `[modele_demande]` | copier la section 0 du modèle (module `referentiel`, § 6) dans le référentiel du projet, et changer `meta.version` |
| un ticket de variante de représentation ne trouve pas de catégorie | référentiel installé avant la 3.4.0, sans M04 | copier du modèle (module `referentiel`, § 6) le bloc M04, les options `representations` et `evenements`, les possibilités `variante_representation` et `temps_reel` et la règle de choix sur les possibilités requises, et changer `meta.version` ; pour le temps réel, renseigner le courtier dans la section 2 du fichier d'invariants |
| un ticket temps réel sans variante de représentation ne trouve pas de catégorie | seul M04 permet l'option `evenements` | permettre `evenements` dans une autre catégorie de votre référentiel, ou en créer une |
| l'export refuse : sel de l'instance absent alors qu'un journal existe | autre clone du dépôt de tickets, ou sel supprimé | recopier, au même emplacement, `<git-common-dir>/agent2prompt/sel` du clone qui a commencé les journaux |
| l'export refuse : registre des écarts réécrit | une ligne exportée a changé, ou n'est plus décidée | la rétablir telle qu'elle a été exportée ; une décision nouvelle s'inscrit sur une ligne nouvelle |
| l'export refuse : historique du registre des concepts réécrit | historique de la branche réécrit, ou export lancé depuis une autre branche | exporter depuis la branche d'intégration, celle où le journal a été commencé |
| l'IA refuse le remplacement de la réponse actuelle | version d'API publiée : retirer un champ y est cassant (socle, SC1.INV-2) | choisir le paramètre de vue ou la négociation de contenu, ou une version `v2` |
| l'IA retient une option refusée par la catégorie | règle de validation ignorée | la refuser à la validation ; le skill la rejette (scénario R13) |
| l'image n'est pas analysée | fichier absent, non versionné, ou pas en PNG | déposer le PNG dans `maquettes/`, le versionner, renseigner `image_objectif` et `analyse_image` |
| l'IA applique la méthode sans choix | activation acceptée par erreur | relancer la session et refuser la confirmation |
