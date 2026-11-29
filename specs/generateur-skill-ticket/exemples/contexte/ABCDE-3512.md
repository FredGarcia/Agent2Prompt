# Contexte chargé pour résoudre chaque feuille de ABCDE-3512

Mesure statique et déterministe (generateur-skill-ticket, critère P7), produite par `outils/mesurer-contexte.mjs`. Projet mesuré : aucun ; ni documents de la clé ni champ, la vue des nœuds est celle d'un champ vide. Tailles en caractères ; tokens estimés à un pour 4 caractères.

À l'activation : ce que Gemini CLI charge de lui-même (noms et descriptions des skills et des agents installés, corps du skill activé ; corps d'un agent à son invocation). Au plus : en plus, ce que la consigne fait lire pour résoudre le ticket, sans ce qu'elle fait écrire. Chaque contexte est séparé : la session d'un skill et chaque agent ont le leur.

## Point d'entrée de l'orchestrateur, pour le ticket ABCDE-3512 entier

| Borne | Taille |
|---|---|
| à l'activation | 125 339 car., 31 335 tokens |
| au plus | 297 428 car., 74 357 tokens |

- `orchestrateur-c7e : nom et description` : 1 501 car., chargés au démarrage de Gemini CLI
- `orchestrateur-c7e/SKILL.md` : 123 838 car., corps du skill, à son activation
- `projet/docs/c7e/meso-contrats.md` : 17 714 car., copie du projet du fichier d'invariants, lue au démarrage
- `orchestrateur-c7e/modules/acceptable/SKILL.md` : 13 724 car., lu au premier lancement, et avant une action qu'un refus pourrait arrêter
- `orchestrateur-c7e/modules/qualification/SKILL.md` : 19 330 car., lu à l'ouverture et à l'analyse de chaque ticket
- `orchestrateur-c7e/modules/referentiel/SKILL.md` : 45 516 car., lu à l'ouverture et à l'analyse de chaque ticket
- `projet/docs/c7e/referentiel-meso-contrats.toml` : 24 852 car., référentiel du projet, écrit à l'identique du modèle à l'installation
- `projet/docs/demandes/ABCDE-3512/ticket.toml` : 4 718 car., le ticket, une instance du référentiel
- `orchestrateur-c7e/socle/SKILL.md` : 18 589 car., socle, quand le ticket touche son domaine
- `orchestrateur-c7e/references/java.md` : 13 731 car., référentiel d'une couche que le ticket touche
- `orchestrateur-c7e/references/angular.md` : 13 915 car., référentiel d'une couche que le ticket touche

## Feuilles

| Feuille | Session, activation | Session, au plus | Plus grand contexte | Somme des contextes |
|---|---|---|---|---|
| ABCDE-3512 | 7 152 tokens, 23 % | 30 149 tokens, 41 % | 30 149 tokens, 41 % | 109 624 tokens, 147 % |

Les pourcentages rapportent chaque taille à celle du point d'entrée de l'orchestrateur, à la même borne pour l'activation, au plus pour le reste. La somme réunit les contextes qui travaillent pour la feuille : sa session, ses agents de couche, ses sous-agents de rôle.

## Arbre entier

| Mesure | Au plus |
|---|---|
| plus grand contexte de l'arbre, session du skill ticket-abcde-3512 | 30 149 tokens, 41 % |
| somme des 10 contextes du nœud et des observateurs | 126 932 tokens, 171 % |

Aucun contexte de l'arbre ne charge plus que le pourcentage du plus grand ; la somme dit ce que l'arbre lit en tout, quand chaque contexte relit ce qu'il lui faut, au plus.

## Lectures répétées

Sur la somme des contextes de l'arbre, 44 091 tokens (35 %) viennent de fichiers lus dans plusieurs contextes, chacun séparé des autres ; lus une seule fois chacun, les fichiers de l'arbre feraient 82 841 tokens, 111 % du point d'entrée de l'orchestrateur. Une lecture répétée n'est pas une relecture du travail : c'est le même fichier chargé dans un autre contexte.

| Fichier | Contextes qui le lisent | Lu de nouveau, au plus |
|---|---|---|
| `ticket-abcde-3512/modules/invariants/SKILL.md` | 4 | 8 958 tokens |
| `ticket-abcde-3512/modules/methode/SKILL.md` | 3 | 7 259 tokens |
| `ticket-abcde-3512/ticket.toml` | 6 | 5 898 tokens |
| `ticket-abcde-3512/modules/champ/SKILL.md` | 3 | 4 801 tokens |
| `ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md` | 3 | 3 680 tokens |
| `ticket-abcde-3512/modules/vue/SKILL.md` | 3 | 2 635 tokens |
| `ticket-abcde-3512/references/java/cibles-invariants.md` | 3 | 2 571 tokens |
| `ticket-abcde-3512/modules/champ-depot/SKILL.md` | 3 | 2 487 tokens |
| `ticket-abcde-3512/modules/documents/SKILL.md` | 2 | 1 819 tokens |
| `ticket-abcde-3512/references/angular/cibles-invariants.md` | 2 | 1 514 tokens |
| `ticket-abcde-3512/modules/meso-contrats/SKILL.md` | 4 | 1 307 tokens |
| `vue du nœud ABCDE-3512` | 3 | 1 167 tokens |

## Observateurs de l'arbre, sur attente

Invoqués par le skill d'un nœud quand le champ attend une observation d'ordre 2 ou 3 ; mesurés une fois pour l'arbre, hors des sommes par nœud.

| Contexte | À l'activation | Au plus |
|---|---|---|
| observateur ticket-abcde-3512-observateur-2 | 2 993 car., 749 tokens | 34 715 car., 8 679 tokens |
| observateur ticket-abcde-3512-observateur-3 | 2 794 car., 699 tokens | 34 516 car., 8 629 tokens |

## Détail par nœud

### ABCDE-3512, racine et feuille

| Contexte | À l'activation | Au plus |
|---|---|---|
| session du skill ticket-abcde-3512 | 28 605 car., 7 152 tokens | 120 593 car., 30 149 tokens |
| agent ticket-abcde-3512-persistance | 5 150 car., 1 288 tokens | 54 115 car., 13 529 tokens |
| agent ticket-abcde-3512-back | 5 283 car., 1 321 tokens | 69 107 car., 17 277 tokens |
| agent ticket-abcde-3512-front | 5 652 car., 1 413 tokens | 71 961 car., 17 991 tokens |
| sous-agent ticket-abcde-3512-redacteur | 2 864 car., 716 tokens | 56 407 car., 14 102 tokens |
| sous-agent ticket-abcde-3512-analyste | 1 908 car., 477 tokens | 16 339 car., 4 085 tokens |
| sous-agent ticket-abcde-3512-relecteur | 1 819 car., 455 tokens | 22 078 car., 5 520 tokens |
| sous-agent ticket-abcde-3512-qualite | 1 862 car., 466 tokens | 27 894 car., 6 974 tokens |

Lu par session du skill ticket-abcde-3512 :

- `noms et descriptions du skill et des agents installés` : 2 305 car., chargés au démarrage de Gemini CLI
- `ticket-abcde-3512/SKILL.md` : 26 300 car., corps du skill, à son activation
- `ticket-abcde-3512/modules/meso-contrats/SKILL.md` : 1 742 car., module `meso-contrats`
- `ticket-abcde-3512/modules/vue/SKILL.md` : 5 270 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3512/modules/champ/SKILL.md` : 9 601 car., modules `vue` et `champ` du skill racine
- `ticket-abcde-3512/modules/documents/SKILL.md` : 7 273 car., module `documents`
- `ticket-abcde-3512/modules/methode/SKILL.md` : 14 518 car., module `methode`
- `ticket-abcde-3512/modules/recette/SKILL.md` : 4 368 car., module `recette`
- `ticket-abcde-3512/modules/kits/SKILL.md` : 7 830 car., module `kits`
- `ticket-abcde-3512/modules/invariants/SKILL.md` : 11 943 car., module `invariants`
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `ticket.toml`
- `ticket-abcde-3512/references/agent-tdd-jira/tracabilite.md` : 6 697 car., `references/agent-tdd-jira/tracabilite.md`
- `vue du nœud ABCDE-3512` : 2 333 car., vue.mjs generer docs/demandes/ABCDE-3512 --noeud ABCDE-3512
- `projet/docs/c7e/meso-contrats.md, § 1, § 2, § 3, § 4, § 5, § 6, § 7` : 15 695 car., invariants.mjs sections --couche persistance --couche backend --couche frontend --registre

Lu par agent ticket-abcde-3512-persistance :

- `ticket-abcde-3512/agents/ticket-abcde-3512-persistance.md` : 5 150 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/champ-depot/SKILL.md` : 4 973 car., module `champ-depot` du skill racine
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `.gemini/skills/ticket-abcde-3512/ticket.toml`
- `ticket-abcde-3512/modules/meso-contrats/SKILL.md` : 1 742 car., `.gemini/skills/ticket-abcde-3512/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3512/modules/option-persistance-schema/SKILL.md` : 1 013 car., `.gemini/skills/ticket-abcde-3512/modules/option-persistance-schema/SKILL.md`
- `ticket-abcde-3512/modules/option-persistance-crud/SKILL.md` : 1 251 car., `.gemini/skills/ticket-abcde-3512/modules/option-persistance-crud/SKILL.md`
- `ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3512/modules/invariants/SKILL.md` : 11 943 car., `.gemini/skills/ticket-abcde-3512/modules/invariants/SKILL.md`
- `ticket-abcde-3512/socle/couche-persistance.md` : 2 836 car., `.gemini/skills/ticket-abcde-3512/socle/couche-persistance.md`
- `ticket-abcde-3512/references/java/cibles-invariants.md` : 5 141 car., `.gemini/skills/ticket-abcde-3512/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 1, § 5, § 6` : 7 989 car., invariants.mjs sections --couche persistance

Lu par agent ticket-abcde-3512-back :

- `ticket-abcde-3512/agents/ticket-abcde-3512-back.md` : 5 283 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/champ-depot/SKILL.md` : 4 973 car., module `champ-depot` du skill racine
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `.gemini/skills/ticket-abcde-3512/ticket.toml`
- `ticket-abcde-3512/modules/meso-contrats/SKILL.md` : 1 742 car., `.gemini/skills/ticket-abcde-3512/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3512/modules/option-backend-regles/SKILL.md` : 880 car., `.gemini/skills/ticket-abcde-3512/modules/option-backend-regles/SKILL.md`
- `ticket-abcde-3512/modules/option-backend-fonctionnalites/SKILL.md` : 746 car., `.gemini/skills/ticket-abcde-3512/modules/option-backend-fonctionnalites/SKILL.md`
- `ticket-abcde-3512/modules/option-backend-endpoints/SKILL.md` : 965 car., `.gemini/skills/ticket-abcde-3512/modules/option-backend-endpoints/SKILL.md`
- `ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3512/modules/invariants/SKILL.md` : 11 943 car., `.gemini/skills/ticket-abcde-3512/modules/invariants/SKILL.md`
- `ticket-abcde-3512/socle/couche-backend.md` : 15 672 car., `.gemini/skills/ticket-abcde-3512/socle/couche-backend.md`
- `ticket-abcde-3512/references/java/cibles-invariants.md` : 5 141 car., `.gemini/skills/ticket-abcde-3512/references/java/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 3, § 5, § 6` : 9 685 car., invariants.mjs sections --couche backend

Lu par agent ticket-abcde-3512-front :

- `ticket-abcde-3512/agents/ticket-abcde-3512-front.md` : 5 652 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/champ-depot/SKILL.md` : 4 973 car., module `champ-depot` du skill racine
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `.gemini/skills/ticket-abcde-3512/ticket.toml`
- `ticket-abcde-3512/modules/meso-contrats/SKILL.md` : 1 742 car., `.gemini/skills/ticket-abcde-3512/modules/meso-contrats/SKILL.md`
- `ticket-abcde-3512/modules/option-frontend-elements_graphiques/SKILL.md` : 1 842 car., `.gemini/skills/ticket-abcde-3512/modules/option-frontend-elements_graphiques/SKILL.md`
- `ticket-abcde-3512/modules/option-frontend-fonctionnalites/SKILL.md` : 1 885 car., `.gemini/skills/ticket-abcde-3512/modules/option-frontend-fonctionnalites/SKILL.md`
- `ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md` : 7 359 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/cycle-tdd.md`
- `ticket-abcde-3512/modules/invariants/SKILL.md` : 11 943 car., `.gemini/skills/ticket-abcde-3512/modules/invariants/SKILL.md`
- `ticket-abcde-3512/socle/couche-frontend.md` : 15 673 car., `.gemini/skills/ticket-abcde-3512/socle/couche-frontend.md`
- `ticket-abcde-3512/references/angular/cibles-invariants.md` : 6 054 car., `.gemini/skills/ticket-abcde-3512/references/angular/cibles-invariants.md`
- `projet/docs/c7e/meso-contrats.md, § 2, § 4, § 5, § 6` : 10 120 car., invariants.mjs sections --couche frontend

Lu par sous-agent ticket-abcde-3512-redacteur :

- `ticket-abcde-3512/agents/ticket-abcde-3512-redacteur.md` : 2 864 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/documents/SKILL.md` : 7 273 car., module `documents`
- `ticket-abcde-3512/references/agent-tdd-jira/parcours-regles-invariants.md` : 11 244 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/parcours-regles-invariants.md`
- `ticket-abcde-3512/references/agent-tdd-jira/ingestion-jira-etapes.md` : 14 032 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/ingestion-jira-etapes.md`
- `ticket-abcde-3512/references/agent-tdd-jira/us-criteres-etapes.md` : 5 649 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/us-criteres-etapes.md`
- `ticket-abcde-3512/references/agent-tdd-jira/analyse-demande-etapes.md` : 6 664 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/analyse-demande-etapes.md`
- `ticket-abcde-3512/references/agent-tdd-jira/binome-agent2test.md` : 3 963 car., `.gemini/skills/ticket-abcde-3512/references/agent-tdd-jira/binome-agent2test.md`
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `.gemini/skills/ticket-abcde-3512/ticket.toml`

Lu par sous-agent ticket-abcde-3512-analyste :

- `ticket-abcde-3512/agents/ticket-abcde-3512-analyste.md` : 1 908 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/references/analyse-projet/regles-invariants.md` : 3 155 car., `.gemini/skills/ticket-abcde-3512/references/analyse-projet/regles-invariants.md`
- `ticket-abcde-3512/references/analyse-projet/cartographie.md` : 6 558 car., `.gemini/skills/ticket-abcde-3512/references/analyse-projet/cartographie.md`
- `ticket-abcde-3512/ticket.toml` : 4 718 car., `ticket.toml`

Lu par sous-agent ticket-abcde-3512-relecteur :

- `ticket-abcde-3512/agents/ticket-abcde-3512-relecteur.md` : 1 819 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/references/java/cibles-invariants.md` : 5 141 car., `references/java/cibles-invariants.md`
- `ticket-abcde-3512/references/angular/cibles-invariants.md` : 6 054 car., `references/angular/cibles-invariants.md`
- `ticket-abcde-3512/references/java/revue.md` : 5 033 car., `.gemini/skills/ticket-abcde-3512/references/<référentiel de la couche>/revue.md`
- `ticket-abcde-3512/references/angular/revue.md` : 4 031 car., `.gemini/skills/ticket-abcde-3512/references/<référentiel de la couche>/revue.md`

Lu par sous-agent ticket-abcde-3512-qualite :

- `ticket-abcde-3512/agents/ticket-abcde-3512-qualite.md` : 1 862 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/references/sonarqube/instance-regles-invariants.md` : 9 277 car., `.gemini/skills/ticket-abcde-3512/references/sonarqube/instance-regles-invariants.md`
- `ticket-abcde-3512/references/sonarqube/examen-local.md` : 16 755 car., `.gemini/skills/ticket-abcde-3512/references/sonarqube/examen-local.md`

### Observateurs

Lu par observateur ticket-abcde-3512-observateur-2 :

- `ticket-abcde-3512/agents/ticket-abcde-3512-observateur-2.md` : 2 993 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/champ/SKILL.md` : 9 601 car., `.gemini/skills/ticket-abcde-3512/modules/champ/SKILL.md`
- `ticket-abcde-3512/modules/vue/SKILL.md` : 5 270 car., `.gemini/skills/ticket-abcde-3512/modules/vue/SKILL.md`
- `ticket-abcde-3512/modules/methode/SKILL.md` : 14 518 car., `.gemini/skills/ticket-abcde-3512/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3512` : 2 333 car., vue.mjs generer docs/demandes/ABCDE-3512 --noeud ABCDE-3512

Lu par observateur ticket-abcde-3512-observateur-3 :

- `ticket-abcde-3512/agents/ticket-abcde-3512-observateur-3.md` : 2 794 car., corps de l'agent, à son invocation
- `ticket-abcde-3512/modules/champ/SKILL.md` : 9 601 car., `.gemini/skills/ticket-abcde-3512/modules/champ/SKILL.md`
- `ticket-abcde-3512/modules/vue/SKILL.md` : 5 270 car., `.gemini/skills/ticket-abcde-3512/modules/vue/SKILL.md`
- `ticket-abcde-3512/modules/methode/SKILL.md` : 14 518 car., `.gemini/skills/ticket-abcde-3512/modules/methode/SKILL.md`
- `vue du nœud ABCDE-3512` : 2 333 car., vue.mjs generer docs/demandes/ABCDE-3512 --noeud ABCDE-3512
