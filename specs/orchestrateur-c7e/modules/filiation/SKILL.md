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
