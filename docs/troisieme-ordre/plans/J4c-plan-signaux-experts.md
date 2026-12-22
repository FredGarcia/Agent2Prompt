# J4c — Les signaux des experts : plan

> **Statut** : ratifié le 2026-12-02, U1 à U4, (a) chacun, selon les recommandations. Jalon choisi par le développeur après J6b : « Signaux de `java` et d'`analyse-projet` ».

## 1. Objet

Le catalogue des signaux du deuxième couplage (`EVOLUTION.md`, section 10.6) garde deux lignes « non mesuré » :

| Spécification | Signal | Lu avec |
|---|---|---|
| `java` | constats et préférences contestés en revue | les constats acceptés |
| `analyse-projet` | recommandations retenues ou écartées | les constats qui les fondent |

Le catalogue dit lui-même la voie : « Un signal non mesuré le reste jusqu'à ce que sa spécification le journalise, à sa prochaine version : la revue de `java`, le rapport d'`analyse-projet`. Un signal disponible devient mesuré quand son système le lit. » La ligne du couplage 2, en section 10.8, compte ces deux signaux parmi ce qui lui manque ; c'est le dernier manque de cette ligne à portée du dépôt, les autres demandant des campagnes réelles ou un second sujet.

## 2. Ce qui existe

| Élément | État |
|---|---|
| `java` 1.1.1, D7 revue | un rapport classé par gravité, constats avec preuve, préférences jamais au-dessus de « suggestion » ; § 5 du module : le développeur choisit les constats à corriger, l'expert repasse en mode produire ; rien ne consigne ce que le développeur a contesté ou écarté ; aucun outil, aucune recette |
| `analyse-projet` 1.0.2, D4 rapport | recommandations traçables vers des constats, annexe `analyse.json` au schéma 1, identifiants stables (E1 à E3) ; D6 « comparaison de deux analyses » réservée depuis 1.0.0, son module `delta` écrit comme intention ; aucun outil, aucune recette |
| Référencements (EV21) | `java` 1.1.1 est référencé par `analyse-projet`, `sonarqube` 1.1.0, `agent-tdd-jira` 1.3.11, `orchestrateur-c7e` 3.11.1 et `generateur-skill-ticket` 1.8.0 ; `analyse-projet` 1.0.2 par le générateur ; le vérificateur exige que la version référencée soit celle du dépôt ; les skills de ticket générés embarquent `references/java/revue.md` et des extraits d'`analyse-projet` |
| Catalogue | `mesuré` : « le système le mesure et le lit, sans qu'il sorte de son instance » ; lieu : un invariant du dépôt ; `sonarqube` et `tension-dashboard-gitlab-agent` y sont |
| Comptes lus avant ce plan | au commit `2204e4d` : 86 pull requests, délai médian 29 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 145 points hors plan, médiane 8, lus sur 19 des 22 lignes ; 23 consignations, délai médian 2,1 h, maximum 51,5 h ; en attente : la n° 111 |

## 3. Proposition

### 3.1 `java` 1.2.0 : la suite de la revue (U1)

- Dimension **D9 « Suite de la revue »**, active, module `suite`.
- Chaque revue remet, avec son rapport, une annexe **`revue.json`** (schéma 1) : périmètre, versions, et chaque constat ou préférence avec son identifiant (`B1`, `M1`, `m1`, `S1`), sa nature (`constat` ou `preference`), sa gravité, sa règle, son emplacement.
- Quand le développeur a choisi, l'expert, en mode produire, écrit la **suite** dans la même annexe : pour chaque constat et chaque préférence, la décision du développeur, d'une liste fermée, `corrige`, `ecarte`, `conteste`, `reporte`, et sa raison dans ses mots quand il conteste ou écarte. Une préférence contestée n'est jamais reclassée en constat ; un constat contesté garde sa preuve ; l'expert ne tire aucune règle d'une suite.
- La revue suivante du même périmètre lit la suite précédente et le dit dans sa synthèse : les constats et préférences contestés, avec les constats acceptés. C'est le signal, mesuré par le système qui le produit.
- Invariants : D9.INV-1 (l'annexe, chaque constat et préférence une fois, sa nature celle du rapport), D9.INV-2 (la suite, décisions de la liste fermée, raisons dans les mots du développeur, jamais inventées, jamais reclassées), D9.INV-3 (la revue suivante lit la suite, compte les contestés avec les acceptés, et le dit). Aucune règle de D1 à D8 ne change.
- Le module `revue` renvoie à `suite` en § 5 ; le référentiel `references/java/revue.md` des skills de ticket suit.

### 3.2 `analyse-projet` 1.1.0 : D6 active, le delta (U2)

- **D6 « Comparaison de deux analyses »** passe de `reserved` à `active` ; le module `delta` est écrit pour de bon.
- **Les décisions du développeur** : au cadrage d'une analyse qui en suit une autre, l'analyste recueille, pour chaque recommandation de l'analyse précédente, sa décision, `retenue`, `ecartee` ou `reportee`, et sa raison dans ses mots. L'annexe passe au **schéma 2** : un bloc `suite` (analyse précédente, sa date et ses révisions, les décisions), facultatif ; une annexe au schéma 1 se lit toujours, sans suite.
- **L'outil `outils/delta.mjs`**, premier outil de la spécification : deux `analyse.json` du même projet en entrée ; en sortie un rapport d'évolution et un **`delta.json`** (schéma 1) : constats `resolu`, `nouveau`, `persistant`, par identifiant stable ; évolution de l'état de chaque axe ; pour chaque recommandation de l'analyse précédente, sa décision et le sort de ses constats, `suivie` (retenue, constats résolus), `en_cours` (retenue, constats persistants), `ecartee`, `reportee`, `sans_decision` (suite absente) ; déterministe à entrées identiques. L'analyste reste en lecture seule : le delta s'écrit à côté du rapport, jamais dans le projet (D1.INV-2).
- **Règle changée** : si un skill référencé, le socle ou un expert a changé de version entre les deux analyses, un constat absent de la seconde dont la règle appartient à ce skill est marqué `regle_changee`, pas `resolu` (E3). Un constat résolu et un constat nouveau de même axe et de même règle, à des emplacements différents, sont signalés comme déplacement probable, sans être rapprochés.
- Invariants : D6.INV-1 (la comparaison par identifiant stable, chaque constat classé une fois, déterministe), D6.INV-2 (chaque recommandation précédente, sa décision du développeur et le sort de ses constats ; une décision ne vient jamais de l'outil ni de l'analyste), D6.INV-3 (règle changée distinguée de résolu ; déplacement probable signalé, non décidé), D6.INV-4 (le rapport d'évolution et `delta.json` cohérents, le delta écrit hors du projet). Recette `tests/delta.test.mjs`, CI `recette-analyse-projet.yml`.

### 3.3 Le catalogue et la viabilité (U3)

- Section 10.6 : les deux lignes passent à **`mesuré`**, lieux `java:D9.INV-3` et `analyse-projet:D6.INV-2` ; la phrase sur les signaux non mesurés dit qu'il n'en reste aucun, et que ces deux signaux sortiront d'une instance quand un système qui porte ces livrables, l'orchestrateur ou le générateur, les fera sortir par une correspondance du socle d'observation.
- Section 10.8, ligne 2 : « les signaux non mesurés de `java` et d'`analyse-projet` » quitte ce qui manque ; la ligne reste prouvée, sur les mêmes preuves.
- Aucune règle `EVn` ne change : `EVOLUTION.md` reste en 1.0.0.

### 3.4 Versions et livraison (U4)

- `java` 1.2.0 ; `analyse-projet` 1.1.0 (référence `java` 1.2.0).
- Par EV21, patchs des skills qui référencent `java` : `sonarqube` 1.1.1, `agent-tdd-jira` 1.3.12, `orchestrateur-c7e` 3.11.2, `generateur-skill-ticket` 1.8.1 (références `java` 1.2.0 et `analyse-projet` 1.1.0, exemples régénérés, leurs référentiels embarqués suivant).
- Un seul commit, six versions, six transmissions (EV16) ; README, CHANGELOG avec la ligne des comptes de la section 2 (`2204e4d`), glossaire, modes d'emploi.

## 4. Limites

- Une décision consignée est celle que le développeur a dite à l'expert : la suite d'une revue et le bloc `suite` d'une analyse ne prouvent pas ce qui s'est fait dans le projet, seulement ce qui a été décidé ; le delta, lui, lit l'effet dans les constats.
- `java` n'a pas d'outil : D9 se prouve par ses invariants et le contrôle de sortie du module, comme D7 ; seul le delta d'`analyse-projet` a une recette.
- Les deux signaux restent `mesuré` : ils ne sortent pas de l'instance, et l'observatoire ne les compte pas ; l'export est un jalon ultérieur.
- Un seul sujet ratifie.

## 5. Décisions à ratifier

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| U1 | `java`, la suite de la revue | (a) D9 active, module `suite`, annexe `revue.json` remise avec la revue et complétée par la suite, la revue suivante la lit ; (b) la suite en markdown seulement, sans annexe ; (c) laisser non mesuré | (a) | (a) |
| U2 | `analyse-projet`, le delta | (a) D6 active, outil `delta.mjs` avec recette et CI, `analyse.json` schéma 2 avec le bloc `suite`, `delta.json` ; (b) D6 active sans outil, la comparaison faite par l'analyste selon le module ; (c) les décisions seules dans le rapport, D6 toujours réservée | (a) | (a) |
| U3 | Statut au catalogue | (a) `mesuré`, lieux `java:D9.INV-3` et `analyse-projet:D6.INV-2`, l'export plus tard ; (b) `exporté` dès ce jalon, par l'export de l'orchestrateur : socle d'observation 1.9.0, orchestrateur 3.12.0, observatoire 1.11.0 | (a) | (a) |
| U4 | Livraison | (a) une seule pull request, les six versions ; (b) deux pull requests, `analyse-projet` et le générateur d'abord, `java` et ses quatre référents ensuite | (a) | (a) |

## 6. Réalisation

- **PR n° 113**, ouverte le 2026-12-05, un commit (`a7cd8ae`), sur `2204e4d`, fusionnée le même jour à 17 h 27 (`015cac3`) ; les onze points hors plan ratifiés, consignés par la PR n° 114 ; CI au vert, 41 contrôles, dont un ignoré (la recette réelle de sonarqube, sans instance) ; la recette de scenario-playwright, 618 contrôles sur 618, sous Linux et sous Windows.
- **`java` 1.2.0** : D9, la suite de la revue, module `suite` ; annexe `revue.json`, décisions `corrige`, `ecarte`, `conteste`, `reporte`, `attend` ; D9.INV-1 à D9.INV-3.
- **`analyse-projet` 1.1.0** : D6 active ; `outils/delta.mjs`, `tests/delta.test.mjs` (6 tests), `recette-analyse-projet.yml` ; annexe au schéma 2, bloc `suite` ; D6.INV-1 à D6.INV-4.
- **`EVOLUTION.md`** : 10.6, les deux signaux à `mesuré` ; 10.8, la ligne du deuxième couplage ne les compte plus ; contrat 1.0.0 inchangé.
- **Cascade d'EV21** : neuf versions, pas six (section 3.4) : `sonarqube` 1.1.1, `agent-tdd-jira` 1.3.12, `agent2test` 1.7.1, `agent2dev` 1.5.1 (constitution d'exemple 2.1.3, méthode 1.3.12, migration), `orchestrateur-c7e` 3.11.2, `generateur-skill-ticket` 1.8.1 (exemples régénérés), `scenario-playwright` 1.7.1 (version des scripts, 38 empreintes).
- **CHANGELOG** : section J4c, avec la ligne « Comptes lus avant le plan (commit `2204e4d`) », la deuxième du dépôt, recalculée à l'identique.
- **Recettes** : analyse-projet 6, outils 50, observatoire 45, orchestrateur 32, générateur 396 (1 ignoré) ; scenario-playwright en local, 609 sur 618, les 9 échecs de l'environnement déjà relevés en J3g ; copie CRLF au vert.
- **Hors plan, à ratifier** (onze points, listés dans la pull request) : la cascade à neuf versions ; la constitution d'exemple d'Agent2Dev en 2.1.3 ; les référentiels java inclus montés aussi ; sonarqube 1.1.1 épinglé par le générateur ; la règle nouvelle du relecteur ; la version des scripts de scenario-playwright, le pilote de sonarqube inchangé ; le schéma de `revue.json` ; les détails du delta ; les exemples à java 1.2.0 ; les recettes du dépôt ; les registres titrés à la version courante.
- **Écart au plan** : la section 3.4 ne comptait que les référents directs de java ; EV21 s'applique aussi aux référents de ceux qui montent.
