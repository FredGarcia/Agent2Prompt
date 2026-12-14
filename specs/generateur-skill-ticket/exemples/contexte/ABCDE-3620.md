# Contexte chargé pour résoudre chaque feuille de ABCDE-3620

Mesure statique et déterministe (generateur-skill-ticket, critère P7), produite par `outils/mesurer-contexte.mjs`. Projet mesuré : specs/generateur-skill-ticket/exemples/ABCDE-3620-resolution/tickets. Tailles en caractères ; tokens estimés à un pour 4 caractères.

À l'activation : ce que Gemini CLI charge de lui-même (noms et descriptions des skills et des agents installés, corps du skill activé ; corps d'un agent à son invocation). Au plus : en plus, ce que la consigne fait lire pour résoudre le ticket, sans ce qu'elle fait écrire. Chaque contexte est séparé : la session d'un skill et chaque agent ont le leur.

## Point d'entrée de l'orchestrateur, pour le ticket ABCDE-3620 entier

| Borne | Taille | Budget |
|---|---|---|
| à l'activation | 77 461 car., 19 366 tokens | 25 000 tokens, tenu |
| au plus | 259 411 car., 64 853 tokens | 80 000 tokens, du manifeste de l'orchestrateur, tenu |

- `orchestrateur-c7e : nom et description` : 1 677 car., chargés au démarrage de Gemini CLI
- `orchestrateur-c7e/SKILL.md` : 75 784 car., corps du skill, à son activation
- `projet/docs/c7e/meso-contrats.md` : 18 113 car., copie du projet du fichier d'invariants, lue au démarrage
- `orchestrateur-c7e/modules/acceptable/SKILL.md` : 14 854 car., lu au premier lancement, et avant une action qu'un refus pourrait arrêter
- `orchestrateur-c7e/modules/qualification/SKILL.md` : 20 557 car., lu à l'ouverture et à l'analyse de chaque ticket
- `orchestrateur-c7e/modules/referentiel/SKILL.md` : 45 516 car., lu à l'ouverture et à l'analyse de chaque ticket
- `projet/docs/c7e/referentiel-meso-contrats.toml` : 24 852 car., référentiel du projet, écrit à l'identique du modèle à l'installation
- `projet/docs/demandes/ABCDE-3620/ticket.toml` : 3 170 car., le ticket, une instance du référentiel
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature` : 3 482 car., documents de la clé
- `projet/docs/demandes/ABCDE-3620/us.md` : 2 435 car., documents de la clé
- `orchestrateur-c7e/socle/SKILL.md` : 18 589 car., socle, quand le ticket touche son domaine
- `orchestrateur-c7e/references/java.md` : 16 467 car., référentiel d'une couche que le ticket touche
- `orchestrateur-c7e/references/angular.md` : 13 915 car., référentiel d'une couche que le ticket touche

## Feuilles

| Feuille | Session, activation | Session, au plus | Plus grand contexte | Somme des contextes |
|---|---|---|---|---|
| ABCDE-3620-1.1 | 4 795 tokens, 25 % | 18 396 tokens, 28 % | 18 396 tokens, 28 % | 47 772 tokens, 74 % |
| ABCDE-3620-1.2 | 5 052 tokens, 26 % | 20 697 tokens, 32 % | 21 218 tokens, 33 % | 56 925 tokens, 88 % |
| ABCDE-3620-2 | 4 934 tokens, 26 % | 19 715 tokens, 30 % | 19 715 tokens, 30 % | 53 222 tokens, 82 % |

Les pourcentages rapportent chaque taille à celle du point d'entrée de l'orchestrateur, à la même borne pour l'activation, au plus pour le reste. La somme réunit les contextes qui travaillent pour la feuille : sa session, ses agents de couche, ses sous-agents de rôle.

## Arbre entier

| Mesure | Au plus |
|---|---|
| plus grand contexte de l'arbre, session du skill ticket-abcde-3620 | 30 707 tokens, 47 % |
| somme des 20 contextes des 5 nœuds et des observateurs | 241 133 tokens, 372 % |

Aucun contexte de l'arbre ne charge plus que le pourcentage du plus grand ; la somme dit ce que l'arbre lit en tout, quand chaque contexte relit ce qu'il lui faut, au plus.

Le budget du ticket, 80 000 tokens, du manifeste de l'orchestrateur, borne aussi chaque contexte de l'arbre : le plus grand en prend 38 %.

## Lectures répétées

Sur la somme des contextes de l'arbre, 94 314 tokens (39 %) viennent de fichiers lus dans plusieurs contextes, chacun séparé des autres ; lus une seule fois chacun, les fichiers de l'arbre feraient 146 820 tokens, 226 % du point d'entrée de l'orchestrateur. Une lecture répétée n'est pas une relecture du travail : c'est le même fichier chargé dans un autre contexte.

| Fichier | Contextes qui le lisent | Lu de nouveau, au plus |
|---|---|---|
| `ticket-abcde-3620/references/sonarqube/examen-local.md` | 3 | 8 536 tokens |
| `ticket-abcde-3620/modules/garde/SKILL.md` | 8 | 8 421 tokens |
| `ticket-abcde-3620/modules/champ-depot/SKILL.md` | 7 | 7 935 tokens |
| `vue du nœud ABCDE-3620` | 3 | 6 139 tokens |
| `ticket-abcde-3620/modules/champ/SKILL.md` | 3 | 5 348 tokens |
| `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` | 3 | 5 070 tokens |
| `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` | 3 | 3 680 tokens |
| `noms et descriptions des 5 skills et des agents installés` | 5 | 3 517 tokens |
| `ticket-abcde-3620/modules/methode/SKILL.md` | 3 | 3 443 tokens |
| `ticket-abcde-3620/references/analyse-projet/cartographie.md` | 3 | 3 279 tokens |
| `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` | 2 | 3 265 tokens |
| `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` | 2 | 3 265 tokens |
| `ticket-abcde-3620-2/modules/invariants/SKILL.md` | 2 | 3 263 tokens |
| `ticket-abcde-3620-1-2/ticket.toml` | 4 | 3 241 tokens |
| `ticket-abcde-3620/modules/vue/SKILL.md` | 3 | 2 764 tokens |
| `ticket-abcde-3620-2/ticket.toml` | 4 | 2 333 tokens |
| `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` | 3 | 2 151 tokens |
| `ticket-abcde-3620/modules/documents/SKILL.md` | 2 | 2 057 tokens |
| `ticket-abcde-3620/modules/vue-noeud/SKILL.md` | 4 | 1 925 tokens |
| `ticket-abcde-3620-1-1/ticket.toml` | 4 | 1 815 tokens |
| `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` | 2 | 1 558 tokens |
| `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` | 2 | 1 558 tokens |
| `ticket-abcde-3620-2/references/angular/cibles-invariants.md` | 2 | 1 514 tokens |
| `ticket-abcde-3620/references/java/revue.md` | 2 | 1 396 tokens |
| `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` | 2 | 1 323 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` | 3 | 1 036 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` | 3 | 954 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` | 3 | 931 tokens |
| `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA01 CA02 CA03 CA05` | 2 | 664 tokens |
| `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @front de CA05` | 2 | 507 tokens |
| `ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md` | 2 | 448 tokens |
| `ticket-abcde-3620-2/modules/meso-contrats/SKILL.md` | 2 | 363 tokens |
| `ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md` | 2 | 327 tokens |
| `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA03 CA04` | 2 | 298 tokens |

## Racine et nœuds intermédiaires

Ils coordonnent leurs sous-tickets, ratifient et, pour la racine, font rédiger les documents de la clé ; mesurés hors des sommes par feuille.

| Nœud | Session, au plus | Somme des contextes |
|---|---|---|
| ABCDE-3620, racine | 30 707 tokens, 47 % | 49 715 tokens, 77 % |
| ABCDE-3620-1, composé | 14 361 tokens, 22 % | 14 361 tokens, 22 % |

## Observateurs de l'arbre, sur attente

Invoqués par le skill d'un nœud quand le champ attend une observation d'ordre 2 ou 3 ; mesurés une fois pour l'arbre, hors des sommes par nœud.

| Contexte | À l'activation | Au plus |
|---|---|---|
| observateur ticket-abcde-3620-observateur-2 | 2 993 car., 749 tokens | 38 380 car., 9 595 tokens |
| observateur ticket-abcde-3620-observateur-3 | 2 794 car., 699 tokens | 38 181 car., 9 546 tokens |

## Détail par nœud

### ABCDE-3620, racine

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620 | 25 941 car., 6 486 tokens | 122 827 car., 30 707 tokens |
| sous-agent ticket-abcde-3620-redacteur | 3 809 car., 953 tokens | 76 032 car., 19 008 tokens |

Lu par session du skill ticket-abcde-3620 :

- `noms et descriptions des 5 skills et des agents installés` : 3 517 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620/SKILL.md` : 22 424 car., corps du skill, à son activation
- `ticket-abcde-3620/modules/meso-contrats/SKILL.md` : 2 047 car., module `meso-contrats`
- `ticket-abcde-3620/modules/acceptable/SKILL.md` : 9 652 car., module `acceptable`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 528 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3620/modules/champ/SKILL.md` : 10 696 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3620/modules/documents/SKILL.md` : 8 225 car., module `documents`
- `ticket-abcde-3620/modules/sous-tickets/SKILL.md` : 2 116 car., module `sous-tickets`
- `ticket-abcde-3620/modules/recette/SKILL.md` : 1 584 car., modules `sous-tickets` et `recette`
- `ticket-abcde-3620/modules/kits/SKILL.md` : 10 248 car., modules `kits` et `acceptable`
- `ticket-abcde-3620/modules/invariants/SKILL.md` : 13 125 car., module `invariants`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., module `methode`
- `projet/docs/demandes/ABCDE-3620/us.md` : 2 435 car., `docs/demandes/ABCDE-3620/us.md`
- `ticket-abcde-3620/references/agent-tdd-jira/tracabilite.md` : 6 777 car., `references/agent-tdd-jira/tracabilite.md`
- `vue du nœud ABCDE-3620` : 12 278 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620
- `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` : 5 290 car., invariants.mjs sections --registre

Lu par sous-agent ticket-abcde-3620-redacteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-redacteur.md` : 3 809 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/documents/SKILL.md` : 8 225 car., module `documents`
- `ticket-abcde-3620/references/agent-tdd-jira/parcours-regles-invariants.md` : 12 275 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/parcours-regles-invariants.md`
- `ticket-abcde-3620/references/agent-tdd-jira/ingestion-jira-etapes.md` : 14 271 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/ingestion-jira-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/us-criteres-etapes.md` : 5 647 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/us-criteres-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/analyse-demande-etapes.md` : 6 740 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/analyse-demande-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/binome-agent2test.md` : 4 436 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/binome-agent2test.md`
- `ticket-abcde-3620/ticket.toml` : 3 170 car., `.gemini/skills/ticket-abcde-3620/ticket.toml`
- `ticket-abcde-3620-1/ticket.toml` : 2 797 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`

### ABCDE-3620-1, composé

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1 | 12 930 car., 3 233 tokens | 57 442 car., 14 361 tokens |

Lu par session du skill ticket-abcde-3620-1 :

- `noms et descriptions des 5 skills et des agents installés` : 3 517 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1/SKILL.md` : 9 413 car., corps du skill, à son activation
- `ticket-abcde-3620-1/modules/meso-contrats/SKILL.md` : 1 967 car., module `meso-contrats`
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1/modules/sous-tickets/SKILL.md` : 1 920 car., module `sous-tickets`
- `ticket-abcde-3620-1/modules/recette/SKILL.md` : 1 718 car., module `recette`
- `ticket-abcde-3620-1/modules/invariants/SKILL.md` : 12 899 car., module `invariants`
- `ticket-abcde-3620-1/modules/methode/SKILL.md` : 915 car., module `methode`
- `vue du nœud ABCDE-3620-1` : 7 135 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1
- `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` : 5 290 car., invariants.mjs sections --registre

### ABCDE-3620-1.1, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1-1 | 19 177 car., 4 795 tokens | 73 582 car., 18 396 tokens |
| agent ticket-abcde-3620-1-1-persistance | 5 343 car., 1 336 tokens | 59 360 car., 14 840 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 15 186 car., 3 797 tokens |
| sous-agent ticket-abcde-3620-relecteur | 2 072 car., 518 tokens | 13 883 car., 3 471 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 29 074 car., 7 269 tokens |

Lu par session du skill ticket-abcde-3620-1-1 :

- `noms et descriptions des 5 skills et des agents installés` : 3 517 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1-1/SKILL.md` : 15 660 car., corps du skill, à son activation
- `ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md` : 1 306 car., module `meso-contrats`
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1-1/modules/methode/SKILL.md` : 10 153 car., module `methode`
- `ticket-abcde-3620-1-1/modules/recette/SKILL.md` : 2 539 car., module `recette`
- `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` : 13 059 car., module `invariants`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `ticket.toml`
- `vue du nœud ABCDE-3620-1.1` : 2 395 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1.1
- `projet/docs/c7e/meso-contrats.md, § 1, § 5, § 6, § 7` : 8 674 car., invariants.mjs sections --couche persistance --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA03 CA04` : 1 192 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA03,@ABCDE-3620-CA04 --couches @back

Lu par agent ticket-abcde-3620-1-1-persistance :

- `ticket-abcde-3620-1-1/agents/ticket-abcde-3620-1-1-persistance.md` : 5 343 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `.gemini/skills/ticket-abcde-3620-1-1/ticket.toml`
- `ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md` : 1 306 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-1-1/modules/option-persistance-crud/SKILL.md` : 1 363 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/option-persistance-crud/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` : 13 059 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/invariants/SKILL.md`
- `ticket-abcde-3620-1-1/socle/couche-persistance.md` : 2 836 car., `.gemini/skills/ticket-abcde-3620-1-1/socle/couche-persistance.md`
- `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` : 6 230 car., `.gemini/skills/ticket-abcde-3620-1-1/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 1, § 5, § 6` : 8 151 car., invariants.mjs sections --couche persistance
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA03 CA04` : 1 192 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA03,@ABCDE-3620-CA04 --couches @back

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 4 301 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 2 072 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` : 6 230 car., `references/java/cibles-invariants.md`
- `ticket-abcde-3620/references/java/revue.md` : 5 581 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 10 140 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 17 072 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### ABCDE-3620-1.2, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1-2 | 20 206 car., 5 052 tokens | 82 785 car., 20 697 tokens |
| agent ticket-abcde-3620-1-2-back | 6 061 car., 1 516 tokens | 84 869 car., 21 218 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 17 088 car., 4 272 tokens |
| sous-agent ticket-abcde-3620-relecteur | 2 072 car., 518 tokens | 13 883 car., 3 471 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 29 074 car., 7 269 tokens |

Lu par session du skill ticket-abcde-3620-1-2 :

- `noms et descriptions des 5 skills et des agents installés` : 3 517 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1-2/SKILL.md` : 16 689 car., corps du skill, à son activation
- `ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md` : 1 791 car., module `meso-contrats`
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1-2/modules/methode/SKILL.md` : 10 153 car., module `methode`
- `ticket-abcde-3620-1-2/modules/recette/SKILL.md` : 3 231 car., module `recette`
- `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` : 13 059 car., module `invariants`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `ticket.toml`
- `vue du nœud ABCDE-3620-1.2` : 4 333 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1.2
- `projet/docs/c7e/meso-contrats.md, § 2, § 3, § 5, § 6, § 7` : 10 370 car., invariants.mjs sections --couche backend --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA01 CA02 CA03 CA05` : 2 653 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA01,@ABCDE-3620-CA02,@ABCDE-3620-CA03,@ABCDE-3620-CA05 --couches @back

Lu par agent ticket-abcde-3620-1-2-back :

- `ticket-abcde-3620-1-2/agents/ticket-abcde-3620-1-2-back.md` : 6 061 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `.gemini/skills/ticket-abcde-3620-1-2/ticket.toml`
- `ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md` : 1 791 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-endpoints/SKILL.md` : 1 327 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-endpoints/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-representations/SKILL.md` : 3 851 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-representations/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-evenements/SKILL.md` : 2 596 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-evenements/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` : 13 059 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/invariants/SKILL.md`
- `ticket-abcde-3620-1-2/socle/couche-backend.md` : 15 672 car., `.gemini/skills/ticket-abcde-3620-1-2/socle/couche-backend.md`
- `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` : 6 230 car., `.gemini/skills/ticket-abcde-3620-1-2/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 3, § 5, § 6` : 9 847 car., invariants.mjs sections --couche backend
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA01 CA02 CA03 CA05` : 2 653 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA01,@ABCDE-3620-CA02,@ABCDE-3620-CA03,@ABCDE-3620-CA05 --couches @back

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 4 301 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 2 072 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` : 6 230 car., `references/java/cibles-invariants.md`
- `ticket-abcde-3620/references/java/revue.md` : 5 581 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 10 140 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 17 072 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### ABCDE-3620-2, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-2 | 19 734 car., 4 934 tokens | 78 858 car., 19 715 tokens |
| agent ticket-abcde-3620-2-front | 5 918 car., 1 480 tokens | 76 919 car., 19 230 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 15 877 car., 3 970 tokens |
| sous-agent ticket-abcde-3620-relecteur | 2 072 car., 518 tokens | 12 157 car., 3 040 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 29 074 car., 7 269 tokens |

Lu par session du skill ticket-abcde-3620-2 :

- `noms et descriptions des 5 skills et des agents installés` : 3 517 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-2/SKILL.md` : 16 217 car., corps du skill, à son activation
- `ticket-abcde-3620-2/modules/meso-contrats/SKILL.md` : 1 450 car., module `meso-contrats`
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-2/modules/methode/SKILL.md` : 10 149 car., module `methode`
- `ticket-abcde-3620-2/modules/recette/SKILL.md` : 2 657 car., module `recette`
- `ticket-abcde-3620-2/modules/invariants/SKILL.md` : 13 049 car., module `invariants`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `ticket.toml`
- `vue du nœud ABCDE-3620-2` : 3 209 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-2
- `projet/docs/c7e/meso-contrats.md, § 2, § 4, § 5, § 6, § 7` : 10 805 car., invariants.mjs sections --couche frontend --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @front de CA05` : 2 027 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA05 --couches @front

Lu par agent ticket-abcde-3620-2-front :

- `ticket-abcde-3620-2/agents/ticket-abcde-3620-2-front.md` : 5 918 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/garde/SKILL.md` : 4 812 car., module `garde` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 290 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `.gemini/skills/ticket-abcde-3620-2/ticket.toml`
- `ticket-abcde-3620-2/modules/meso-contrats/SKILL.md` : 1 450 car., `.gemini/skills/ticket-abcde-3620-2/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-2/modules/option-frontend-elements_graphiques/SKILL.md` : 903 car., `.gemini/skills/ticket-abcde-3620-2/modules/option-frontend-elements_graphiques/SKILL.md`
- `ticket-abcde-3620-2/modules/option-frontend-fonctionnalites/SKILL.md` : 992 car., `.gemini/skills/ticket-abcde-3620-2/modules/option-frontend-fonctionnalites/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-2/modules/invariants/SKILL.md` : 13 049 car., `.gemini/skills/ticket-abcde-3620-2/modules/invariants/SKILL.md`
- `ticket-abcde-3620-2/socle/couche-frontend.md` : 15 673 car., `.gemini/skills/ticket-abcde-3620-2/socle/couche-frontend.md`
- `ticket-abcde-3620-2/references/angular/cibles-invariants.md` : 6 054 car., `.gemini/skills/ticket-abcde-3620-2/references/angular/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 4, § 5, § 6` : 10 282 car., invariants.mjs sections --couche frontend
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @front de CA05` : 2 027 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA05 --couches @front

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 4 301 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 2 072 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-2/references/angular/cibles-invariants.md` : 6 054 car., `references/angular/cibles-invariants.md`
- `ticket-abcde-3620/references/angular/revue.md` : 4 031 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 10 140 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 17 072 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### Observateurs

Lu par observateur ticket-abcde-3620-observateur-2 :

- `ticket-abcde-3620/agents/ticket-abcde-3620-observateur-2.md` : 2 993 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ/SKILL.md` : 10 696 car., `.gemini/skills/ticket-abcde-3620/modules/champ/SKILL.md`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 528 car., `.gemini/skills/ticket-abcde-3620/modules/vue/SKILL.md`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., `.gemini/skills/ticket-abcde-3620/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3620` : 12 278 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620

Lu par observateur ticket-abcde-3620-observateur-3 :

- `ticket-abcde-3620/agents/ticket-abcde-3620-observateur-3.md` : 2 794 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ/SKILL.md` : 10 696 car., `.gemini/skills/ticket-abcde-3620/modules/champ/SKILL.md`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 528 car., `.gemini/skills/ticket-abcde-3620/modules/vue/SKILL.md`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., `.gemini/skills/ticket-abcde-3620/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3620` : 12 278 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620
