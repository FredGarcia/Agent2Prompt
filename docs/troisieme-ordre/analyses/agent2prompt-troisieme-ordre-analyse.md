# Agent2Prompt vers la cybernétique de troisième ordre — analyse préparatoire

> **Objet** : préparer le passage du dépôt `FredGarcia/agent2prompt` à un système cybernétique de troisième ordre.
> **Instantané** : branche `main`, commit `dfd697b` (fusion de la PR n° 70, 23 novembre 2026).
> **Méthode** : analyse statique, en lecture seule ; aucun script du dépôt n'a été exécuté. Les renvois `fichier:ligne` portent sur ce commit ; un chemin sans préfixe est relatif à `specs/`.
> **Statut** : proposition. Rien n'est décidé ici : les choix structurants sont listés au § 8, pour ratification, selon le cycle propose → ratifie → procède.

---

## 0. Synthèse

**Constat.** Agent2Prompt est déjà un système de second ordre mature et borné, à deux échelles.

- *Dépôt* : la boucle d'`EVOLUTION.md` § 5 (spécification → transmission → IA qui implémente → écarts signalés → version ratifiée) se déclare elle-même de second ordre (`EVOLUTION.md:80`). Elle est régulée au premier ordre par `tools/verifier.mjs` et huit workflows.
- *Systèmes* : le registre des concepts de l'orchestrateur C7E, les couples O1/O2 d'Agent2Dev et d'Agent2Test, le champ d'observation et l'apprentissage du générateur portent chacun une boucle de second ordre explicite ; quatorze points d'entrée sur seize portent une « clause de second ordre ».

**Ce qui borne.** La régression est arrêtée volontairement : constitution vérifiée par empreinte et publiée par un humain, liste fermée de règles modifiables, méta-critères fixes, niveau d'observation plafonné à 3 avec le développeur au-dessus. C'est cohérent avec l'objection classique de von Foerster et de Glanville : empiler des observateurs ne fait pas un ordre nouveau.

**Conséquence de conception.** Le troisième ordre ne peut être ni un « O4 », ni un réflexif du réflexif. L'« ordre 3 » du générateur (`generateur-skill-ticket/modules/champ/SKILL.md:42`) est un *niveau d'observation* interne à un système de second ordre ; il faut le distinguer, dans le vocabulaire, de l'*ordre cybernétique 3*.

**Où le troisième ordre est déjà en germe.** Trois germes, aucun bouclé :

1. *Réflexivité sociale* (Umpleby) : sept clauses de second ordre décrivent en réalité l'effet de l'outil sur des personnes ou une organisation (revue, rapport, quality gate, tableau de bord, classement, définition de « terminé », charge de validation). Seul SonarQube en mesure les signaux.
2. *Observateur distribué* (Lepskiy) : le binôme Agent2Dev ↔ Agent2Test, le champ partagé, le registre partagé entre projets que prépare l'orchestrateur (E3), le « socle d'observation partagé » laissé ouvert par le bilan du générateur.
3. *Modèle de l'acceptable* (M. Ashby) : intentions refusées, leçons interdites, fiche validée avant toute modification — éparpillés par système, figés, jamais observés eux-mêmes.

**Écart principal.** Le retour instance → dépôt reste porté à la main (`EVOLUTION.md:80`, `generateur-skill-ticket/modules/apprentissage/SKILL.md:39`). La transmission descend du dépôt vers les IA avec empreintes et installateur ; le récepteur ne redevient pas source par un canal outillé. Dans les termes du principe de résonance (`orchestrateur-c7e/SKILL.md:246`), passer au troisième ordre, c'est rendre la résonance réciproque et collective à l'échelle de l'écosystème.

**Proposition.** Une définition opérationnelle en trois couplages (§ 4), huit écarts (§ 5), une trajectoire en sept jalons conforme à `EVOLUTION.md` (§ 6), neuf invariants candidats `OC3.INV-k` (§ 7) et huit décisions à ratifier avant toute modification du dépôt (§ 8).

---

## 1. Périmètre et méthode

- **Lu en entier** : `README.md`, `EVOLUTION.md` ; point d'entrée d'`orchestrateur-c7e` (§ 0 à 8, 12 à 14, 16) ; point d'entrée d'`agent2dev` (§ 1 à 6) ; point d'entrée de `generateur-skill-ticket` (§ 1 à 8) ; modules `observateur`, `reflexif`, `apprenant`, `referentiel`, `autonomie`, `memoire` d'Agent2Dev et la constitution de son `noyau` ; modules `champ` et `apprentissage` du générateur et son `BILAN.md` ; module `mesure` de l'orchestrateur ; § 6 de la gouvernance SonarQube.
- **Lu par sondage** : les clauses de second ordre des autres points d'entrée ; Agent2Test (§ 4, registre, invariants de D11) ; en-tête de `tools/verifier.mjs` ; en-tête de `CHANGELOG.md`.
- **Mesuré par script**, hors du dépôt : statuts des modules et des registres, invariants énoncés, épinglages, références et citations croisées ; vocabulaire hors `transmissions/` ; historique Git.
- **Limites** : ni le vérificateur ni les recettes n'ont été joués (la CI les joue à chaque PR) ; les modules non cités ont été vus par leur manifeste et leur description seulement.

---

## 2. État des lieux

### 2.1 Chiffres

| Mesure | Valeur |
|---|---|
| Spécifications | 16 : 15 transmissibles et `socle-back-front`, non transmissible |
| Modules déclarés | 178 : 151 actifs, 27 réservés |
| Invariants énoncés | environ 650 `Dn.INV-k` dans les points d'entrée, remplacés compris, et 21 `SCn` dans le socle |
| Transmissions conservées | 70 |
| Historique | 195 commits du 23 septembre au 23 novembre 2026, jusqu'à la PR n° 70 |
| Régulation automatique | `tools/verifier.mjs` et 8 workflows : vérification, installateur, six recettes |
| Vocabulaire, hors `transmissions/` | « second ordre » dans 99 fichiers, « premier ordre » dans 31, « troisième ordre » dans aucun ; « ordre 3 » dans 34 fichiers, tous liés au générateur |

### 2.2 Familles et boucles présentes

| Famille | Spécifications | Boucles présentes |
|---|---|---|
| Socle et experts | `socle-back-front`, `java`, `angular`, `analyse-projet`, `sonarqube` | référentiels d'invariants ; clauses déclaratives ; SonarQube mesure ses effets |
| Chaîne TDD et outillage | `agent-tdd-jira`, `agents-paralleles-gitlab`, `capture-sprint-jira`, `scenario-playwright`, `skill4appli` | méthode, garde-fous, mémoire ; clauses déclaratives |
| Systèmes réflexifs | `agent2dev`, `agent2test` | O1 et O2 complets, constitution, point CP-4, grand livre chaîné |
| Méta-méthode C7E | `orchestrateur-c7e`, `generateur-skill-ticket` | second ordre borné par un registre ; champ à trois niveaux d'observation ; apprentissage permanent |
| Médiation humain–IA | `explication-hote-ia`, `tension-dashboard-gitlab-agent` | rendre visibles l'hôte d'IA et l'influence de l'outil |

### 2.3 Couplages

- Le générateur est le nœud le plus couplé : il référence huit spécifications.
- Agent2Dev cite agent-tdd-jira 56 fois ; analyse-projet cite java 35 fois et angular 29 fois.
- Tout couplage passe par un épinglage explicite : une règle commune ne change jamais en silence sous un skill (`EVOLUTION.md` § 8). Deux versions du socle coexistent : 1.1.0, incluse par l'orchestrateur et référencée par le générateur ; 1.0.1, incluse par les cinq autres skills qui l'embarquent. Au troisième ordre, cette carte des épinglages devient un état observable de l'écosystème.

---

## 3. Les boucles existantes, ordre par ordre

### 3.1 Premier ordre : la régulation

| Lieu | Mécanisme | Preuve |
|---|---|---|
| Dépôt | vérificateur : manifestes, versions, registres, épinglages, invariants définis et cités, transmissions fidèles, README et glossaire à jour, historique caché | en-tête de `tools/verifier.mjs` ; `verifier.yml` à chaque PR |
| Dépôt | aller-retour exact des transmissions, table sha256 | `tools/bundle.mjs` |
| Orchestrateur | tests déduits des risques, gates par profondeur | `orchestrateur-c7e`, D5.INV-1 à D5.INV-3 |
| Agent2Dev, Agent2Test | `observateur` : mesures et alertes, aucune action sur les cycles | `agent2dev`, D14.INV-1 |
| Générateur | arbre vérifié, héritage contrôlé, assemblage sans token | `generateur-skill-ticket`, D1 et D2 |

### 3.2 Second ordre : l'observation de l'observation

| Lieu | Mécanisme | Preuve |
|---|---|---|
| Dépôt | l'IA qui implémente révèle les angles morts ; ses écarts deviennent la version suivante ; le développeur ratifie | `EVOLUTION.md:80` |
| Orchestrateur | boucle en six temps ; une adaptation de la méthode est une entrée `proposed` du registre ; l'IA ne promeut rien ; capacité de second ordre bornée par le registre | `orchestrateur-c7e/SKILL.md:237-248`, `:273`, D6.INV-1 et D6.INV-2 (`:592`) |
| Agent2Dev, Agent2Test | O2 (`apprenant`, `reflexif`, `referentiel`) propose et ne décide jamais ; seule évolution autonome : la suspension, dans le sens sûr ; le `reflexif` mesure ses propres suspensions et propositions ; O1 n'appelle jamais O2 | `agent2dev/SKILL.md:165` ; D16.INV-1 ; `agent2dev/modules/reflexif/SKILL.md:20` ; `agent2test/SKILL.md:349` |
| Générateur | niveaux d'observation 1 à 3, développeur au-dessus ; récurrences par motif et profondeur, veille, tendance | `generateur-skill-ticket/modules/champ/SKILL.md:42` ; module `apprentissage`, § 4 |
| Quatorze points d'entrée | « clause de second ordre » : l'observateur fait partie de ce qu'il observe | tableau du § 3.4 |

### 3.3 Points fixes : où la régression s'arrête

- **Constitution** d'Agent2Dev : point fixe du système, empreinte SHA-256 comparée au grand livre au démarrage, publication par une commande humaine hors du bus (`agent2dev/modules/noyau/SKILL.md:96-122`).
- **Liste fermée** des règles modifiables et de leurs bornes ; **méta-critères** du second ordre (fenêtre de 10 décisions, exposition minimale de 3, marge de 15 points) fixés par la constitution (`agent2dev/modules/referentiel/SKILL.md:52-54`).
- **Gouvernance jamais autonome** (`agent2dev/modules/autonomie/SKILL.md:21`).
- **Invariants jamais affaiblis, archives jamais éditées** (`EVOLUTION.md:57`).
- **Énoncé explicite** : la régression s'arrête à la constitution, au skill et à la gouvernance humaine, pour que les observations restent comparables dans le temps (`agent2dev/SKILL.md:165`, `agent2test/SKILL.md:154`).

Lecture : ces points fixes jouent le rôle de formes propres. Le troisième ordre doit les garder comme butées, tout en rendant observable et gouvernée leur dérive.

### 3.4 Les quatorze clauses de second ordre, relues

| Clause | Ce qu'elle dit | Nature réelle |
|---|---|---|
| `java/SKILL.md:95` | la revue oriente les choix du développeur | effet sur une personne |
| `analyse-projet/SKILL.md:82` | le rapport oriente les décisions, donc le projet | effet sur une organisation |
| `sonarqube/SKILL.md:129` | le quality gate change le comportement de ceux qu'il mesure | effet sur une équipe, mesuré (gouvernance § 6) |
| `tension-dashboard-gitlab-agent/SKILL.md:99` | le tableau de bord influence le développeur | effet sur une personne ; verdict et action journalisés, sans boucle d'analyse décrite |
| `capture-sprint-jira/SKILL.md:73` | le classement oriente le traitement du ticket | effet sur une organisation |
| `agent-tdd-jira/SKILL.md:86` | critères et scénarios deviennent la définition de « terminé » | effet sur une équipe |
| `agents-paralleles-gitlab/SKILL.md:67` | la charge de validation du développeur, non la machine, fixe le nombre de demandes menées de front | effet sur une personne |
| `angular/SKILL.md:108` | le constat se distingue de la préférence | précaution d'observateur |
| `skill4appli/SKILL.md:94` | la mémoire oriente ce que l'agent croit du projet | effet sur l'observateur IA |
| `scenario-playwright/SKILL.md:190` | la traduction n'est pas neutre | effet de l'interprète |
| `explication-hote-ia/SKILL.md:99` | l'explicateur fait partie de ce qu'il explique | effet d'observation |
| `generateur-skill-ticket/SKILL.md:86` | un niveau agit sur la manière d'observer du niveau inférieur, jamais sur son objet | structure du second ordre |
| `agent2dev/SKILL.md:165`, `agent2test/SKILL.md:154` | O1 constate, O2 juge et propose ; régression arrêtée | structure du second ordre |

Les sept premières relèvent de la réflexivité sociale, territoire du troisième ordre chez Umpleby. Elles sont traitées par précaution déclarative, pas par une boucle, sauf chez SonarQube.

### 3.5 « Niveau d'observation 3 » n'est pas « ordre cybernétique 3 »

Le générateur a déjà un observateur d'ordre 3 : il juge fondée ou non une proposition d'ordre 2, met un motif en veille et fait le bilan de clôture (`generateur-skill-ticket/modules/champ/SKILL.md:42`). Son bilan a confirmé le plafond, 3 plus l'humain, sans appel à un quatrième niveau (`generateur-skill-ticket/BILAN.md:81`). C'est un observateur d'observateurs dans la même clôture : cybernétiquement, cela reste du second ordre.

Proposition de vocabulaire : **N1 à N3** pour les niveaux d'observation internes à un système, **OC1 à OC3** pour les ordres cybernétiques. Le format `skill-ticket.observation/1` ne change pas : son champ `ordre` désigne un niveau, ce que fixeront `EVOLUTION.md` et le glossaire. Les préfixes `OC`, `N` et `SO` ne sont pris par aucune unité du dépôt.

---

## 4. Quel troisième ordre ?

### 4.1 Lectures disponibles

| Lecture | Référence | Objet du troisième ordre | Exigence pour Agent2Prompt |
|---|---|---|---|
| Cybernétique sociale, des systèmes conceptuels | Umpleby (1997, 2017), à partir de la réflexivité de Soros | co-évolution des descriptions et des systèmes sociaux qu'elles décrivent ; croyances de plusieurs observateurs | observer ce que spécifications, mesures et vues font aux équipes, et réciproquement |
| Environnements auto-développants poly-sujets | Lepskiy (2015, 2018) ; Espejo et Lepskiy (2021) | observateur distribué ; sujets aux positions épistémiques différentes ; responsabilité sociale | plusieurs sujets observants et décideurs, un milieu commun, un environnement qui se développe lui-même |
| Régulation éthique, paradigme centré sur les modèles | M. Ashby (2022) | un troisième modèle, celui de l'acceptable, et un troisième observateur qui examine les actions avant leur exécution, avec droit de veto | un modèle de l'acceptable explicite, versionné, appliqué avant l'action |
| Économie des discours | Boxer et Kenny (1990) ; Kenny (2009) | ce qui configure le sujet observateur lui-même, et l'éthique qui en découle | vigilance sur la manière dont l'outillage d'IA configure l'expérience des développeurs |
| Objection | von Foerster (entretien de 1990) et Glanville, rapportés par M. Ashby (2022) | un troisième ordre retomberait dans les précédents | aucun O4 : le troisième ordre change la nature du couplage, pas la hauteur de l'empilement |

### 4.2 Définition opérationnelle proposée (R1)

> **OC3, pour Agent2Prompt** : la régulation, par l'écosystème lui-même et avec ses environnements humains, de l'ensemble de ses systèmes de second ordre — sans niveau d'observation supplémentaire.

Elle tient en trois couplages :

1. **Entre systèmes** (Lepskiy). Chaque système de second ordre se rend observable aux autres dans un milieu commun ; aucun ne se juge seul ; l'état de l'écosystème — versions épinglées, registres, écarts — est lui-même observé.
2. **Description ↔ pratique** (Umpleby). Le dépôt observe ce que ses spécifications, ses mesures et ses vues font aux personnes qui s'en servent ; ce retour devient matière de version.
3. **Valeurs** (M. Ashby). L'acceptable est un modèle explicite, versionné, épinglé, appliqué avant l'action, observé dans ses refus et ses dérogations, et révisé par une conversation entre sujets distincts — jamais par un agent.

### 4.3 Lecture 7E au troisième niveau de récursion

`EVOLUTION.md` § 6 applique déjà le cycle 7E un niveau au-dessus de chaque spécification. OC3 en ajoute un troisième : spécification → dépôt → écosystème.

| Phase | Au niveau de l'écosystème |
|---|---|
| Éléments | observations, propositions, décisions, refus et dérogations venus de toutes les instances |
| Espace | le milieu commun (socle d'observation) et l'observatoire du dépôt |
| Engendrent | les couplages entre systèmes — binôme, références, épinglages — et les conversations de révision |
| État | l'état des formes propres : constitutions, méta-critères, modèle de l'acceptable, carte des épinglages |
| Expression | les versions des spécifications et du modèle de l'acceptable ; les rapports d'effets |
| Évolutif | la dérive gouvernée des formes propres |
| Environnement | équipes, référents, commanditaires, hôtes d'IA ; projets voisins (méta-projet 12 facteurs × 7E, binôme) |

### 4.4 Principe de résonance

Aujourd'hui, la source (le dépôt) se transmet aux récepteurs (IA, développeurs) par `transmissions/`, avec empreintes et installateur : la descente est outillée. La remontée — le récepteur qui devient source à son tour, la source transformée par sa transmission — passe par des comptes rendus et des propositions portées à la main. OC3, c'est la résonance rendue réciproque, outillée et collective.

### 4.5 Ce qui ne change pas

Ratification humaine de toute adaptation ; O1 n'appelle jamais O2 ; niveau d'observation plafonné à 3 ; points fixes gardés comme butées ; exécution locale ; aucune connexion par défaut, dans l'esprit de la dimension D25 d'Agent2Dev.

---

## 5. Écarts

| Id | Écart | Preuves | Couplage |
|---|---|---|---|
| G1 | Aucun milieu commun d'observation. Chaque système a ses formats, cohérents mais fermés : champ, relevé et registre d'apprentissage du générateur, journal de tests d'Agent2Test, grands livres, `concepts.json`, registre des écarts, journal de gouvernance SonarQube | `generateur-skill-ticket/BILAN.md:135` propose un socle d'observation partagé ; E3 du générateur (`generateur-skill-ticket/SKILL.md:109`) ; E3 de l'orchestrateur prépare un registre partagé entre projets, qui n'existe pas encore (`orchestrateur-c7e/SKILL.md:548`) | 1 |
| G2 | Retour instance → dépôt manuel. Aucune zone d'accueil des retours ; aucun modèle de ticket GitHub (`.github/` ne contient que `scripts/` et `workflows/`) | `EVOLUTION.md:80` ; `generateur-skill-ticket/modules/apprentissage/SKILL.md:39` | 1, 2 |
| G3 | Effets sur les personnes déclarés, rarement mesurés : sept clauses, une seule mesurée ; campagne de mesure de la valeur réservée, alors qu'elle est décrite comme la fermeture de la boucle au niveau de la méthode | § 3.4 ; `sonarqube/modules/gouvernance/SKILL.md:87` ; `orchestrateur-c7e/modules/mesure/SKILL.md:14` | 2 |
| G4 | Modèle de l'acceptable éclaté et figé, jamais observé : intentions refusées, leçons interdites, écritures interdites, interdits Git, fiche validée avant toute modification | `agent2dev/modules/noyau/SKILL.md:148` ; `agent2dev/modules/apprenant/SKILL.md:42` ; `orchestrateur-c7e`, D3.INV-1 et D4.INV-3 | 3 |
| G5 | Points fixes sans procédure de révision réflexive : une constitution change par publication humaine, sans seuil de preuve, ni examen contradictoire, ni migration à l'échelle de l'écosystème ; les méta-critères ne sont jamais confrontés d'une instance à l'autre | `agent2dev/modules/noyau/SKILL.md:96-122` ; `agent2dev/modules/referentiel/SKILL.md:54` | 3 |
| G6 | Un seul sujet décideur, un seul modèle observateur : en local, la même personne tient les rôles de développeur et de référent ; observateurs en contextes séparés, mais sur le même modèle | `agent2dev/modules/tableau-de-bord/SKILL.md:26` ; `generateur-skill-ticket/BILAN.md:138` | 1, 3 |
| G7 | Vocabulaire des ordres non canonique : seul l'orchestrateur définit les ordres 1 et 2 ; l'« ordre 3 » du générateur est un niveau ; les clauses mêlent O2 et réflexivité sociale ; rien dans `EVOLUTION.md` ni dans le glossaire | `orchestrateur-c7e/SKILL.md:39` ; § 3.4 et 3.5 | tous |
| G8 | Binôme dyadique, porté par le développeur, jamais observé comme un tout : le relais n8n a été remplacé par l'échange par dossiers, décidé le 23 octobre 2026 et publié en 1.1.0 ; l'exécuteur binôme ou n8n reste réservé dans le générateur | `agent2dev/SKILL.md:209`, `:472` ; E2 du générateur (`generateur-skill-ticket/SKILL.md:108`) | 1 |

### 5.1 Atouts à réutiliser

- Journaux en ajout seul, chaînés par empreintes, partout : journal, grand livre, champ, registre d'apprentissage.
- Cycle de vie `reserved → active → superseded` et points d'extension : le troisième ordre peut entrer sans rupture.
- Épinglage explicite des versions ; archives et transmissions immuables.
- Schémas fermés et contrôles nommés, sans modèle.
- Observateurs sans outil d'écriture, en contexte séparé de ce qu'ils jugent.
- Provenance et angles morts déclarés : Agent2Test rend compte de ce qu'il voit et de ce qu'il ne voit pas ; explication-hote-ia étiquette chaque affirmation par sa provenance.
- Lecture de viabilité plutôt que de conformité (`skill4appli/SKILL.md:98`).

---

## 6. Trajectoire proposée

Règle générale : chaque jalon suit `EVOLUTION.md`. Une dimension nouvelle naît `reserved`, inerte et testée comme inerte, puis devient `active` quand ses invariants ont leurs tests ; une version par commit, et deux versions qui se référencent dans un même commit ; PR, vérificateur, ratification. Les identifiants de dimension et de point d'extension ci-dessous sont les prochains libres de chaque spécification : ils sont indicatifs.

| Jalon | Objet | Livrables | Impact de version, indicatif | Preuve | Ratification |
|---|---|---|---|---|---|
| J0 | Cadre et vocabulaire | `EVOLUTION.md` § 10 « Ordres cybernétiques » : OC1 à OC3, N1 à N3, les trois couplages, règle « un OC3 n'est jamais un N4 » | aucun skill touché | vérificateur vert | R1, R2 |
| J1 | Socle d'observation | spécification `socle-observation` 1.0.0, non transmissible, préfixe `SO` : enveloppe commune (système, version, instance anonymisée, OC, N, type, ancre, preuve, rôle du sujet, décision, empreinte précédente) ; adaptateurs d'export depuis les formats existants, sans les changer | `generateur-skill-ticket` 1.2.0 (D9 réservée, E4) ; `orchestrateur-c7e` 3.6.0 (D12 réservée, E6) ; `agent2dev` 1.2.0 (D26 réservée, E5) ; `agent2test` 1.4.0 (D26 réservée, E6) | tests d'inertie ; champ d'ABCDE-3620 exporté puis relu à l'octet près | R3, R4 |
| J2 | Observatoire du dépôt | `observatoire/` en ajout seul et chaîné ; `tools/observatoire.mjs` : vérifier, agréger par motif × profondeur × spécification × instance, récurrences inter-projets, tendance ; propositions de version en Markdown, jamais appliquées | vérificateur étendu à l'intégrité de l'observatoire | recette sur exports synthétiques ; observatoire altéré refusé | R5 |
| J3 | Modèle de l'acceptable | noyau commun : intentions refusées, actions interdites, périmètres, secrets, leçons interdites ; épinglé par chaque système ; refus, dérogations et faux refus exportés | D26 d'Agent2Dev et d'Agent2Test passent `active` pour les refus | scénarios AP6, NO9 et leurs homologues rejoués contre le noyau commun | R6 |
| J4 | Réflexivité sociale instrumentée | un signal par clause à effet humain, mesuré ou déclaré non mesuré (§ 6.1) ; campagne de mesure D9 de l'orchestrateur activée, avec évaluateur indépendant | versions mineures des skills concernés | un test par signal ; protocole de campagne | catalogue des signaux |
| J5 | Gouvernance distribuée | rôles : développeur, référent, pair, commanditaire, évaluateur ; observateur N3 sur un autre modèle ; procédure de révision des formes propres | `socle-observation` 1.1.0 ; constitutions publiées en version nouvelle | révision refusée sans deux sujets distincts ; aucun agent ne publie | R7 |
| J6 | Clôture autotélique | le dépôt s'applique OC3 : refus du vérificateur, reprises de PR, délais de ratification observés ; lecture 7E étendue au troisième niveau ; lecture de viabilité des trois couplages | `EVOLUTION.md` § 6 et § 10 | chaque couplage prouvé ou déclaré non couvert | R8 |

### 6.1 Signaux de départ pour J4

| Clause | Signal proposé | Disponible aujourd'hui |
|---|---|---|
| tension-dashboard-gitlab-agent | écart entre le verdict affiché et l'action choisie | oui, journalisé (D5.INV-1) |
| sonarqube | acceptations et faux positifs sans hausse des corrections ; suppressions ; exclusions | oui, gouvernance § 6 |
| agents-paralleles-gitlab | décisions en attente et délai de décision, par développeur | en partie : Agent2Dev mesure le délai de décision |
| agent-tdd-jira | critères proposés, amendés ou rejetés au point V2 | dans les décisions d'Agent2Dev |
| analyse-projet | recommandations retenues ou écartées | non |
| capture-sprint-jira | reclassements à la main, part du dossier `à classer` | en partie : rapport JSON |
| java | constats et préférences contestés en revue | non |

---

## 7. Invariants candidats

Numérotation à fixer à l'intégration. Hôte probable : `socle-observation`, sauf OC3.INV-7, qui va dans `EVOLUTION.md`.

- **OC3.INV-1 — Milieu** : une observation qui sort d'un système le fait dans l'enveloppe du socle, avec sa preuve et le rôle de son sujet ; aucun système ne lit le magasin interne d'un autre.
- **OC3.INV-2 — Minimisation** : ce qui passe d'une instance au dépôt ne contient ni code, ni texte de ticket, ni secret, ni nom de client ; seulement des motifs, des profondeurs, des décisions, des mesures et des empreintes.
- **OC3.INV-3 — Retour** : toute proposition d'une instance qui vise une spécification du dépôt est exportable vers l'observatoire ; l'observatoire propose, il n'applique jamais.
- **OC3.INV-4 — Performativité** : toute clause qui décrit un effet sur des personnes nomme au moins un signal, mesuré ou déclaré non mesuré.
- **OC3.INV-5 — Acceptable** : toute action à effet extérieur est confrontée, avant son exécution, à la version épinglée du modèle de l'acceptable ; un refus cite sa règle ; une dérogation humaine porte son motif et nourrit la revue du modèle.
- **OC3.INV-6 — Formes propres** : une constitution, un méta-critère ou le modèle de l'acceptable ne changent que par révision : preuves d'au moins deux instances ou d'un incident, examen par au moins deux sujets distincts, section de migration, publication humaine ; jamais par un agent ; un invariant de sûreté ne s'affaiblit jamais.
- **OC3.INV-7 — Ordres** : ordres cybernétiques et niveaux d'observation se nomment distinctement ; un système n'observe pas au-delà de N3, l'humain au-dessus ; OC3 n'est jamais un N4.
- **OC3.INV-8 — Indépendance** : un observateur juge dans un contexte qui n'a pas produit ce qu'il juge ; au troisième ordre, au moins un observateur est extérieur au système observé : autre modèle, autre tête du binôme, évaluateur, autre personne.
- **OC3.INV-9 — Pluralité** : une décision de troisième ordre porte les rôles d'au moins deux sujets ; un sujet ne ratifie pas seul sa propre proposition.

---

## 8. Décisions à ratifier

| Id | Décision | Options | Recommandation |
|---|---|---|---|
| R1 | Définition d'OC3 | (a) les trois couplages ; (b) une seule lecture, Lepskiy ou Umpleby | (a) : chaque couplage répond à un germe déjà présent |
| R2 | Vocabulaire | OC1 à OC3 pour les ordres, N1 à N3 pour les niveaux ; format du générateur inchangé | oui |
| R3 | Périmètre pilote | (a) générateur, orchestrateur, binôme ; (b) le dépôt seul d'abord | (a) : le générateur a déjà le champ, l'apprentissage et le bilan |
| R4 | Socle d'observation | (a) spécification `socle-observation`, non transmissible ; (b) module d'une spécification existante | (a), sur le modèle de `socle-back-front` |
| R5 | Canal de retour | (a) `observatoire/` dans Agent2Prompt ; (b) dépôt séparé, privé | (a) si OC3.INV-2 tient ; sinon (b) |
| R6 | Modèle de l'acceptable | (a) socle partagé d'emblée ; (b) noyau commun d'abord, constitutions par système autour | (b) puis (a) : les constitutions publiées restent intactes |
| R7 | Révision des formes propres | procédure d'OC3.INV-6 ; monotonie des invariants de sûreté maintenue | oui |
| R8 | Articulations | orchestrateur 4.0.0 (voie (a) du bilan) avant ou après OC3 ; méta-projet 12 facteurs × 7E ; binôme par dossiers (D25) ou par n8n | OC3 avant 4.0.0 ; couplage par dossiers, n8n en transport facultatif seulement |

---

## 9. Risques et garde-fous

- **Régression infinie** : plafond N3 ; OC3 change le couplage, pas la hauteur (OC3.INV-7).
- **Coût de contexte** : le bilan du générateur mesure un arbre qui lit trois à cinq fois ce que lit l'orchestrateur, dont près de la moitié en relectures. OC3 n'ajoute que des exports produits par des scripts, sans modèle ; aucune lecture de plus pour les agents.
- **Goodhart au troisième ordre** : un signal social devenu objectif cesse d'informer. Lire les signaux par paires, comme SonarQube (acceptations sans hausse des corrections) ; aucun classement de personnes.
- **Charge de gouvernance** : le développeur unique est déjà le goulet (`agents-paralleles-gitlab/SKILL.md:67`). J5 suppose d'autres personnes ; sans elles, OC3 reste partiel, et doit le dire.
- **Confidentialité** : tickets et code des clients restent sur le poste ; minimisation (OC3.INV-2), exécution locale, aucune connexion par défaut.
- **Contraintes du vérificateur** : toute nouvelle spécification passe `verifier.mjs` : manifeste, registre, invariants définis et cités, README à jour, glossaire généré, noms d'un autre hôte d'IA interdits hors de l'historique.
- **Étiquette sans boucle** : « troisième ordre » ne se revendique que pour une boucle qui se ferme avec sa preuve ; lecture de viabilité, pas de conformité.

---

## Annexe A — Profil par spécification

Les invariants comptés sont les `Dn.INV-k` énoncés dans le point d'entrée, remplacés compris ; le socle énonce les siens sous la forme `SCn`.

| Spécification | Version | Modules actifs / réservés | Registre : actives / réservées / remplacées | Invariants | Points d'extension | Archives |
|---|---|---|---|---|---|---|
| agent-tdd-jira | 1.3.4 | 9 / 1 | 9 / 1 / 0 | 43 | 4 | 9 |
| agent2dev | 1.1.3 | 21 / 2 | 21 / 2 / 2 | 96 | 4 | 4 |
| agent2test | 1.3.1 | 19 / 2 | 20 / 2 / 3 | 116 | 5 | 4 |
| agents-paralleles-gitlab | 1.0.1 | 6 / 2 | 5 / 2 / 0 | 20 | 2 | 1 |
| analyse-projet | 1.0.2 | 5 / 1 | 5 / 1 / 0 | 16 | 3 | 2 |
| angular | 1.0.1 | 8 / 2 | 8 / 2 / 0 | 30 | 5 | 1 |
| capture-sprint-jira | 1.2.2 | 10 / 2 | 9 / 2 / 1 | 39 | 2 | 5 |
| explication-hote-ia | 1.1.0 | 13 / 2 | 10 / 2 / 0 | 37 | 2 | 3 |
| generateur-skill-ticket | 1.1.1 | 8 / 0 | 8 / 0 / 0 | 29 | 3 | 3 |
| java | 1.1.1 | 7 / 1 | 7 / 1 / 0 | 29 | 5 | 2 |
| orchestrateur-c7e | 3.5.3 | 3 / 1 | 10 / 1 / 0 | 33 | 5 | 11 |
| scenario-playwright | 1.6.1 | 18 / 5 | 17 / 5 / 0 | 76 | 3 | 8 |
| skill4appli | 1.1.1 | 10 / 3 | 9 / 3 / 0 | 34 | 4 | 2 |
| socle-back-front | 1.1.0 | — | — | 21 `SCn` | — | 2 |
| sonarqube | 1.1.0 | 8 / 2 | 8 / 2 / 0 | 34 | 3 | 3 |
| tension-dashboard-gitlab-agent | 2.2.0 | 6 / 1 | 7 / 3 / 0 | 17 | 6 | 2 |

---

## Sources

**Dépôt**

- `FredGarcia/agent2prompt`, commit `dfd697b` : https://github.com/FredGarcia/agent2prompt

**Littérature**

- S. A. Umpleby, « Cybernetics of Conceptual Systems », *Cybernetics and Systems*, 1997 — https://doi.org/10.1080/019697297125886
- S. A. Umpleby, « Third Order Cybernetics as the Evolution of Society », 2017 — liste de ses publications : https://blogs.gwu.edu/umpleby/?p=89
- S. A. Umpleby, « Reflexivity in Social Systems: An Introduction to the Theories of George Soros » — https://blogs.gwu.edu/umpleby/files/2018/08/Stuart-A.-Umpleby-1mn454m.pdf
- S. A. Umpleby, T. A. Medvedeva, V. Lepskiy, « Recent Developments in Cybernetics, from Cognition to Social Systems », *Cybernetics and Systems* 50(4), 2019 — https://doi.org/10.1080/01969722.2019.1574326
- V. E. Lepskiy, « Evolution of cybernetics: philosophical and methodological analysis », *Kybernetes* 47(2), 2018 — https://doi.org/10.1108/K-03-2017-0120
- V. E. Lepskiy, « Philosophical-Methodological Basis for the Formation of Third-Order Cybernetics », *Philosophical Sciences* 10, 2018 — https://doi.org/10.30727/0235-1188-2018-10-7-36
- V. E. Lepskiy, « Economic cybernetics of the self-developing environments (the third order cybernetics) », *Management Science* 5(4), 2015 — https://doi.org/10.26794/2304-022x-2015--4-22-33
- R. Espejo, V. Lepskiy, « An agenda for ontological cybernetics and social responsibility », *Kybernetes* 50(3), 2021 — https://doi.org/10.1108/K-06-2020-0390
- M. Ashby, « Problems with Abstract Observers and Advantages of a Model-Centric Cybernetics Paradigm », *Systems* 10(3):53, 2022 — https://www.mdpi.com/2079-8954/10/3/53
- P. Boxer, V. Kenny, « The economy of discourses: a third-order cybernetics? », *Human Systems Management* 9(4), 1990 — https://content.iospress.com/articles/human-systems-management/hsm9-4-03
- V. Kenny, « There's Nothing Like the Real Thing: Revisiting the Need for a Third-Order Cybernetics », *Constructivist Foundations* 4(2), 2009 — https://philarchive.org/rec/KENTNL
- R. Glanville, « The purpose of second-order cybernetics », *Kybernetes* 33(9/10), 2004 — https://doi.org/10.1108/03684920410556016
