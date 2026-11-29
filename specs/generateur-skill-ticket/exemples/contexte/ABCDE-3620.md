# Contexte chargé pour résoudre chaque feuille de ABCDE-3620

Mesure statique et déterministe (generateur-skill-ticket, critère P7), produite par `outils/mesurer-contexte.mjs`. Projet mesuré : specs/generateur-skill-ticket/exemples/ABCDE-3620-resolution. Tailles en caractères ; tokens estimés à un pour 4 caractères.

À l'activation : ce que Gemini CLI charge de lui-même (noms et descriptions des skills et des agents installés, corps du skill activé ; corps d'un agent à son invocation). Au plus : en plus, ce que la consigne fait lire pour résoudre le ticket, sans ce qu'elle fait écrire. Chaque contexte est séparé : la session d'un skill et chaque agent ont le leur.

## Point d'entrée de l'orchestrateur, pour le ticket ABCDE-3620 entier

| Borne | Taille |
|---|---|
| à l'activation | 125 339 car., 31 335 tokens |
| au plus | 301 797 car., 75 450 tokens |

- `orchestrateur-c7e : nom et description` : 1 501 car., chargés au démarrage de Gemini CLI
- `orchestrateur-c7e/SKILL.md` : 123 838 car., corps du skill, à son activation
- `projet/docs/c7e/meso-contrats.md` : 17 714 car., copie du projet du fichier d'invariants, lue au démarrage
- `orchestrateur-c7e/modules/acceptable/SKILL.md` : 13 724 car., lu au premier lancement, et avant une action qu'un refus pourrait arrêter
- `orchestrateur-c7e/modules/qualification/SKILL.md` : 19 330 car., lu à l'ouverture et à l'analyse de chaque ticket
- `orchestrateur-c7e/modules/referentiel/SKILL.md` : 45 516 car., lu à l'ouverture et à l'analyse de chaque ticket
- `projet/docs/c7e/referentiel-meso-contrats.toml` : 24 852 car., référentiel du projet, écrit à l'identique du modèle à l'installation
- `projet/docs/demandes/ABCDE-3620/ticket.toml` : 3 170 car., le ticket, une instance du référentiel
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature` : 3 482 car., documents de la clé
- `projet/docs/demandes/ABCDE-3620/us.md` : 2 435 car., documents de la clé
- `orchestrateur-c7e/socle/SKILL.md` : 18 589 car., socle, quand le ticket touche son domaine
- `orchestrateur-c7e/references/java.md` : 13 731 car., référentiel d'une couche que le ticket touche
- `orchestrateur-c7e/references/angular.md` : 13 915 car., référentiel d'une couche que le ticket touche

## Feuilles

| Feuille | Session, activation | Session, au plus | Plus grand contexte | Somme des contextes |
|---|---|---|---|---|
| ABCDE-3620-1.1 | 4 259 tokens, 14 % | 16 184 tokens, 21 % | 16 184 tokens, 21 % | 42 332 tokens, 56 % |
| ABCDE-3620-1.2 | 4 517 tokens, 14 % | 18 393 tokens, 24 % | 19 044 tokens, 25 % | 51 394 tokens, 68 % |
| ABCDE-3620-2 | 4 408 tokens, 14 % | 17 374 tokens, 23 % | 17 374 tokens, 23 % | 48 339 tokens, 64 % |

Les pourcentages rapportent chaque taille à celle du point d'entrée de l'orchestrateur, à la même borne pour l'activation, au plus pour le reste. La somme réunit les contextes qui travaillent pour la feuille : sa session, ses agents de couche, ses sous-agents de rôle.

## Arbre entier

| Mesure | Au plus |
|---|---|
| plus grand contexte de l'arbre, session du skill ticket-abcde-3620 | 25 641 tokens, 34 % |
| somme des 20 contextes des 5 nœuds et des observateurs | 214 548 tokens, 284 % |

Aucun contexte de l'arbre ne charge plus que le pourcentage du plus grand ; la somme dit ce que l'arbre lit en tout, quand chaque contexte relit ce qu'il lui faut, au plus.

## Lectures répétées

Sur la somme des contextes de l'arbre, 80 577 tokens (38 %) viennent de fichiers lus dans plusieurs contextes, chacun séparé des autres ; lus une seule fois chacun, les fichiers de l'arbre feraient 133 971 tokens, 178 % du point d'entrée de l'orchestrateur. Une lecture répétée n'est pas une relecture du travail : c'est le même fichier chargé dans un autre contexte.

| Fichier | Contextes qui le lisent | Lu de nouveau, au plus |
|---|---|---|
| `ticket-abcde-3620/references/sonarqube/examen-local.md` | 3 | 8 378 tokens |
| `ticket-abcde-3620/modules/champ-depot/SKILL.md` | 7 | 7 586 tokens |
| `ticket-abcde-3620/modules/champ/SKILL.md` | 3 | 4 963 tokens |
| `vue du nœud ABCDE-3620` | 3 | 4 930 tokens |
| `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` | 3 | 4 639 tokens |
| `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` | 3 | 3 680 tokens |
| `noms et descriptions des 5 skills et des agents installés` | 5 | 3 459 tokens |
| `ticket-abcde-3620/modules/methode/SKILL.md` | 3 | 3 443 tokens |
| `ticket-abcde-3620/references/analyse-projet/cartographie.md` | 3 | 3 279 tokens |
| `ticket-abcde-3620-1-2/ticket.toml` | 4 | 3 241 tokens |
| `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` | 2 | 2 890 tokens |
| `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` | 2 | 2 890 tokens |
| `ticket-abcde-3620-2/modules/invariants/SKILL.md` | 2 | 2 888 tokens |
| `ticket-abcde-3620/modules/vue/SKILL.md` | 3 | 2 637 tokens |
| `ticket-abcde-3620-2/ticket.toml` | 4 | 2 333 tokens |
| `ticket-abcde-3620/modules/documents/SKILL.md` | 2 | 2 006 tokens |
| `ticket-abcde-3620/modules/vue-noeud/SKILL.md` | 4 | 1 925 tokens |
| `ticket-abcde-3620-1-1/ticket.toml` | 4 | 1 815 tokens |
| `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` | 3 | 1 578 tokens |
| `ticket-abcde-3620-2/references/angular/cibles-invariants.md` | 2 | 1 514 tokens |
| `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` | 2 | 1 286 tokens |
| `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` | 2 | 1 286 tokens |
| `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` | 2 | 1 282 tokens |
| `ticket-abcde-3620/references/java/revue.md` | 2 | 1 259 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` | 3 | 954 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` | 3 | 931 tokens |
| `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` | 3 | 910 tokens |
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
| ABCDE-3620, racine | 25 641 tokens, 34 % | 42 705 tokens, 57 % |
| ABCDE-3620-1, composé | 12 361 tokens, 16 % | 12 361 tokens, 16 % |

## Observateurs de l'arbre, sur attente

Invoqués par le skill d'un nœud quand le champ attend une observation d'ordre 2 ou 3 ; mesurés une fois pour l'arbre, hors des sommes par nœud.

| Contexte | À l'activation | Au plus |
|---|---|---|
| observateur ticket-abcde-3620-observateur-2 | 2 993 car., 749 tokens | 34 936 car., 8 734 tokens |
| observateur ticket-abcde-3620-observateur-3 | 2 794 car., 699 tokens | 34 737 car., 8 685 tokens |

## Détail par nœud

### ABCDE-3620, racine

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620 | 23 243 car., 5 811 tokens | 102 564 car., 25 641 tokens |
| sous-agent ticket-abcde-3620-redacteur | 2 864 car., 716 tokens | 68 256 car., 17 064 tokens |

Lu par session du skill ticket-abcde-3620 :

- `noms et descriptions des 5 skills et des agents installés` : 3 459 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620/SKILL.md` : 19 784 car., corps du skill, à son activation
- `ticket-abcde-3620/modules/meso-contrats/SKILL.md` : 2 047 car., module `meso-contrats`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 274 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3620/modules/champ/SKILL.md` : 9 925 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3620/modules/documents/SKILL.md` : 8 023 car., module `documents`
- `ticket-abcde-3620/modules/sous-tickets/SKILL.md` : 2 116 car., module `sous-tickets`
- `ticket-abcde-3620/modules/recette/SKILL.md` : 1 584 car., modules `sous-tickets` et `recette`
- `ticket-abcde-3620/modules/kits/SKILL.md` : 7 699 car., module `kits`
- `ticket-abcde-3620/modules/invariants/SKILL.md` : 11 649 car., module `invariants`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., module `methode`
- `projet/docs/demandes/ABCDE-3620/us.md` : 2 435 car., `docs/demandes/ABCDE-3620/us.md`
- `ticket-abcde-3620/references/agent-tdd-jira/tracabilite.md` : 6 697 car., `references/agent-tdd-jira/tracabilite.md`
- `vue du nœud ABCDE-3620` : 9 859 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620
- `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` : 5 128 car., invariants.mjs sections --registre

Lu par sous-agent ticket-abcde-3620-redacteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-redacteur.md` : 2 864 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/documents/SKILL.md` : 8 023 car., module `documents`
- `ticket-abcde-3620/references/agent-tdd-jira/parcours-regles-invariants.md` : 11 244 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/parcours-regles-invariants.md`
- `ticket-abcde-3620/references/agent-tdd-jira/ingestion-jira-etapes.md` : 14 032 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/ingestion-jira-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/us-criteres-etapes.md` : 5 649 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/us-criteres-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/analyse-demande-etapes.md` : 6 664 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/analyse-demande-etapes.md`
- `ticket-abcde-3620/references/agent-tdd-jira/binome-agent2test.md` : 3 963 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/binome-agent2test.md`
- `ticket-abcde-3620/ticket.toml` : 3 170 car., `.gemini/skills/ticket-abcde-3620/ticket.toml`
- `ticket-abcde-3620-1/ticket.toml` : 2 797 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `.gemini/skills/<skill du sous-ticket>/ticket.toml`

### ABCDE-3620-1, composé

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1 | 12 188 car., 3 047 tokens | 49 442 car., 12 361 tokens |

Lu par session du skill ticket-abcde-3620-1 :

- `noms et descriptions des 5 skills et des agents installés` : 3 459 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1/SKILL.md` : 8 729 car., corps du skill, à son activation
- `ticket-abcde-3620-1/modules/meso-contrats/SKILL.md` : 1 967 car., module `meso-contrats`
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1/modules/sous-tickets/SKILL.md` : 1 920 car., module `sous-tickets`
- `ticket-abcde-3620-1/modules/recette/SKILL.md` : 1 718 car., module `recette`
- `ticket-abcde-3620-1/modules/invariants/SKILL.md` : 11 400 car., module `invariants`
- `ticket-abcde-3620-1/modules/methode/SKILL.md` : 915 car., module `methode`
- `vue du nœud ABCDE-3620-1` : 6 583 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1
- `projet/docs/c7e/meso-contrats.md, § 5, § 6, § 7` : 5 128 car., invariants.mjs sections --registre

### ABCDE-3620-1.1, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1-1 | 17 036 car., 4 259 tokens | 64 735 car., 16 184 tokens |
| agent ticket-abcde-3620-1-1-persistance | 4 444 car., 1 111 tokens | 50 666 car., 12 667 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 14 040 car., 3 510 tokens |
| sous-agent ticket-abcde-3620-relecteur | 1 819 car., 455 tokens | 11 993 car., 2 999 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 27 894 car., 6 974 tokens |

Lu par session du skill ticket-abcde-3620-1-1 :

- `noms et descriptions des 5 skills et des agents installés` : 3 459 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1-1/SKILL.md` : 13 577 car., corps du skill, à son activation
- `ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md` : 1 306 car., module `meso-contrats`
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1-1/modules/methode/SKILL.md` : 10 153 car., module `methode`
- `ticket-abcde-3620-1-1/modules/recette/SKILL.md` : 2 539 car., module `recette`
- `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` : 11 560 car., module `invariants`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `ticket.toml`
- `vue du nœud ABCDE-3620-1.1` : 2 395 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1.1
- `projet/docs/c7e/meso-contrats.md, § 1, § 5, § 6, § 7` : 8 512 car., invariants.mjs sections --couche persistance --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA03 CA04` : 1 192 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA03,@ABCDE-3620-CA04 --couches @back

Lu par agent ticket-abcde-3620-1-1-persistance :

- `ticket-abcde-3620-1-1/agents/ticket-abcde-3620-1-1-persistance.md` : 4 444 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `.gemini/skills/ticket-abcde-3620-1-1/ticket.toml`
- `ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md` : 1 306 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-1-1/modules/option-persistance-crud/SKILL.md` : 1 363 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/option-persistance-crud/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-1-1/modules/invariants/SKILL.md` : 11 560 car., `.gemini/skills/ticket-abcde-3620-1-1/modules/invariants/SKILL.md`
- `ticket-abcde-3620-1-1/socle/couche-persistance.md` : 2 836 car., `.gemini/skills/ticket-abcde-3620-1-1/socle/couche-persistance.md`
- `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` : 5 141 car., `.gemini/skills/ticket-abcde-3620-1-1/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 1, § 5, § 6` : 7 989 car., invariants.mjs sections --couche persistance
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA03 CA04` : 1 192 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA03,@ABCDE-3620-CA04 --couches @back

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 3 155 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-1-1/ticket.toml` : 2 419 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 1 819 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-1-1/references/java/cibles-invariants.md` : 5 141 car., `references/java/cibles-invariants.md`
- `ticket-abcde-3620/references/java/revue.md` : 5 033 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 9 277 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 16 755 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### ABCDE-3620-1.2, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-1-2 | 18 065 car., 4 517 tokens | 73 570 car., 18 393 tokens |
| agent ticket-abcde-3620-1-2-back | 5 162 car., 1 291 tokens | 76 175 car., 19 044 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 15 942 car., 3 986 tokens |
| sous-agent ticket-abcde-3620-relecteur | 1 819 car., 455 tokens | 11 993 car., 2 999 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 27 894 car., 6 974 tokens |

Lu par session du skill ticket-abcde-3620-1-2 :

- `noms et descriptions des 5 skills et des agents installés` : 3 459 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-1-2/SKILL.md` : 14 606 car., corps du skill, à son activation
- `ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md` : 1 791 car., module `meso-contrats`
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-1-2/modules/methode/SKILL.md` : 10 153 car., module `methode`
- `ticket-abcde-3620-1-2/modules/recette/SKILL.md` : 3 231 car., module `recette`
- `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` : 11 560 car., module `invariants`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `ticket.toml`
- `vue du nœud ABCDE-3620-1.2` : 3 965 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-1.2
- `projet/docs/c7e/meso-contrats.md, § 2, § 3, § 5, § 6, § 7` : 10 208 car., invariants.mjs sections --couche backend --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA01 CA02 CA03 CA05` : 2 653 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA01,@ABCDE-3620-CA02,@ABCDE-3620-CA03,@ABCDE-3620-CA05 --couches @back

Lu par agent ticket-abcde-3620-1-2-back :

- `ticket-abcde-3620-1-2/agents/ticket-abcde-3620-1-2-back.md` : 5 162 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `.gemini/skills/ticket-abcde-3620-1-2/ticket.toml`
- `ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md` : 1 791 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-endpoints/SKILL.md` : 1 327 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-endpoints/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-representations/SKILL.md` : 3 851 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-representations/SKILL.md`
- `ticket-abcde-3620-1-2/modules/option-backend-evenements/SKILL.md` : 2 596 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/option-backend-evenements/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-1-2/modules/invariants/SKILL.md` : 11 560 car., `.gemini/skills/ticket-abcde-3620-1-2/modules/invariants/SKILL.md`
- `ticket-abcde-3620-1-2/socle/couche-backend.md` : 15 672 car., `.gemini/skills/ticket-abcde-3620-1-2/socle/couche-backend.md`
- `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` : 5 141 car., `.gemini/skills/ticket-abcde-3620-1-2/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 3, § 5, § 6` : 9 685 car., invariants.mjs sections --couche backend
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @back de CA01 CA02 CA03 CA05` : 2 653 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA01,@ABCDE-3620-CA02,@ABCDE-3620-CA03,@ABCDE-3620-CA05 --couches @back

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 3 155 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-1-2/ticket.toml` : 4 321 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 1 819 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-1-2/references/java/cibles-invariants.md` : 5 141 car., `references/java/cibles-invariants.md`
- `ticket-abcde-3620/references/java/revue.md` : 5 033 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 9 277 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 16 755 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### ABCDE-3620-2, feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3620-2 | 17 629 car., 4 408 tokens | 69 495 car., 17 374 tokens |
| agent ticket-abcde-3620-2-front | 5 034 car., 1 259 tokens | 69 329 car., 17 333 tokens |
| sous-agent ticket-abcde-3620-analyste | 1 908 car., 477 tokens | 14 731 car., 3 683 tokens |
| sous-agent ticket-abcde-3620-relecteur | 1 819 car., 455 tokens | 11 904 car., 2 976 tokens |
| sous-agent ticket-abcde-3620-qualite | 1 862 car., 466 tokens | 27 894 car., 6 974 tokens |

Lu par session du skill ticket-abcde-3620-2 :

- `noms et descriptions des 5 skills et des agents installés` : 3 459 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3620-2/SKILL.md` : 14 170 car., corps du skill, à son activation
- `ticket-abcde-3620-2/modules/meso-contrats/SKILL.md` : 1 450 car., module `meso-contrats`
- `ticket-abcde-3620/modules/vue-noeud/SKILL.md` : 2 566 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., modules `vue-noeud` et `champ-depot` du skill racine
- `ticket-abcde-3620-2/modules/methode/SKILL.md` : 10 149 car., module `methode`
- `ticket-abcde-3620-2/modules/recette/SKILL.md` : 2 657 car., module `recette`
- `ticket-abcde-3620-2/modules/invariants/SKILL.md` : 11 550 car., module `invariants`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `ticket.toml`
- `vue du nœud ABCDE-3620-2` : 2 657 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620-2
- `projet/docs/c7e/meso-contrats.md, § 2, § 4, § 5, § 6, § 7` : 10 643 car., invariants.mjs sections --couche frontend --registre
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @front de CA05` : 2 027 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA05 --couches @front

Lu par agent ticket-abcde-3620-2-front :

- `ticket-abcde-3620-2/agents/ticket-abcde-3620-2-front.md` : 5 034 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ-depot/SKILL.md` : 5 057 car., module `champ-depot` du skill racine
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `.gemini/skills/ticket-abcde-3620-2/ticket.toml`
- `ticket-abcde-3620-2/modules/meso-contrats/SKILL.md` : 1 450 car., `.gemini/skills/ticket-abcde-3620-2/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3620-2/modules/option-frontend-elements_graphiques/SKILL.md` : 903 car., `.gemini/skills/ticket-abcde-3620-2/modules/option-frontend-elements_graphiques/SKILL.md`
- `ticket-abcde-3620-2/modules/option-frontend-fonctionnalites/SKILL.md` : 992 car., `.gemini/skills/ticket-abcde-3620-2/modules/option-frontend-fonctionnalites/SKILL.md`
- `ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3620/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3620-2/modules/invariants/SKILL.md` : 11 550 car., `.gemini/skills/ticket-abcde-3620-2/modules/invariants/SKILL.md`
- `ticket-abcde-3620-2/socle/couche-frontend.md` : 15 673 car., `.gemini/skills/ticket-abcde-3620-2/socle/couche-frontend.md`
- `ticket-abcde-3620-2/references/angular/cibles-invariants.md` : 6 054 car., `.gemini/skills/ticket-abcde-3620-2/references/angular/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 4, § 5, § 6` : 10 120 car., invariants.mjs sections --couche frontend
- `projet/docs/demandes/ABCDE-3620/ABCDE-3620.feature, scénarios @front de CA05` : 2 027 car., verifier-documents.mjs scenarios docs/demandes/ABCDE-3620/ABCDE-3620.feature --cas @ABCDE-3620-CA05 --couches @front

Lu par sous-agent ticket-abcde-3620-analyste :

- `ticket-abcde-3620/agents/ticket-abcde-3620-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/analyse-projet/regles-invariants.md` : 3 155 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3620/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3620/references/analyse-projet/cartographie.md`
- `ticket-abcde-3620-2/ticket.toml` : 3 110 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3620-relecteur :

- `ticket-abcde-3620/agents/ticket-abcde-3620-relecteur.md` : 1 819 car., corps de l'agent, à son invocation
- `ticket-abcde-3620-2/references/angular/cibles-invariants.md` : 6 054 car., `references/angular/cibles-invariants.md`
- `ticket-abcde-3620/references/angular/revue.md` : 4 031 car., `.gemini/skills/ticket-abcde-3620/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3620-qualite :

- `ticket-abcde-3620/agents/ticket-abcde-3620-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md` : 9 277 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3620/references/sonarqube/examen-local.md` : 16 755 car., `.gemini/skills/ticket-abcde-3620/references/sonarqube/examen-local.md`

### Observateurs

Lu par observateur ticket-abcde-3620-observateur-2 :

- `ticket-abcde-3620/agents/ticket-abcde-3620-observateur-2.md` : 2 993 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ/SKILL.md` : 9 925 car., `.gemini/skills/ticket-abcde-3620/modules/champ/SKILL.md`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 274 car., `.gemini/skills/ticket-abcde-3620/modules/vue/SKILL.md`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., `.gemini/skills/ticket-abcde-3620/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3620` : 9 859 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620

Lu par observateur ticket-abcde-3620-observateur-3 :

- `ticket-abcde-3620/agents/ticket-abcde-3620-observateur-3.md` : 2 794 car., corps de l'agent, à son invocation
- `ticket-abcde-3620/modules/champ/SKILL.md` : 9 925 car., `.gemini/skills/ticket-abcde-3620/modules/champ/SKILL.md`
- `ticket-abcde-3620/modules/vue/SKILL.md` : 5 274 car., `.gemini/skills/ticket-abcde-3620/modules/vue/SKILL.md`
- `ticket-abcde-3620/modules/methode/SKILL.md` : 6 885 car., `.gemini/skills/ticket-abcde-3620/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3620` : 9 859 car., vue.mjs generer docs/demandes/ABCDE-3620 --noeud ABCDE-3620
