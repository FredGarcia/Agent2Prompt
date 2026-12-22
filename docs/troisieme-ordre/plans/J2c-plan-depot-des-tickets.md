# J2c — Le dépôt de l'application intact, le dépôt de tickets local : plan

> **Statut** : ratifié le 2026-12-09 : le modèle de C1, celui du développeur ; D1 (a) ; C2 (b), contre la recommandation (a) ; C3 (a) ; C4 (b), contre la recommandation (a). Première livraison fusionnée : pull request n° 127 (`0c2d0e1`), consignation n° 128 ouverte.

## 1. Objet

Les règles du développeur : « Il ne doit pas y avoir d'ajout au dépôt du client » ; « Dépôt client = dépôt faisant l'objet de tickets ».

Son modèle : « le système prend en entrée une application back Java, Liquibase, PostgreSQL et une application front Angular, pour lesquelles nous avons des demandes sous forme de ticket ; chaque ticket vient en entrée également, afin de passer par tout le processus de résolution, depuis l'analyse préalable jusqu'à la démonstration finale au demandeur ». « Le dépôt de l'application reste intègre, et le dépôt de tickets en local et à la disposition du système C7E pour gérer chacune des étapes. »

Aujourd'hui, l'orchestrateur et le générateur versionnent leurs registres et leurs journaux dans le dépôt de l'application, sous `docs/c7e/`, et leurs exports lisent cet historique ; d'autres skills y versionnent leurs fichiers de travail. Le jalon les déplace tous dans le dépôt de tickets. La mise en service des instances réelles (J2b) reprend ensuite.

## 2. Ce qui existe

| Système | Ce qu'il met aujourd'hui dans le dépôt de l'application |
|---|---|
| `orchestrateur-c7e` | `docs/c7e/` : méso-contrats, référentiel, registre des concepts, dont l'export lit l'historique (D12.INV-1), registres des écarts et des kits, connaissances, campagnes, journal et sa tête ; `docs/demandes/` ; commits `[É7-C7E]` ; le skill, déjà masqué par `.git/info/exclude` et `.geminiignore` |
| `generateur-skill-ticket` | `docs/c7e/` : méso-contrats, référentiel, registre d'apprentissage, journal et sa tête ; `docs/demandes/<clé>/arbre/` ; le skill, déjà masqué |
| `agent-tdd-jira` | `docs/demandes/<CLÉ>/us.md` : les US, les critères et les scénarios |
| `sonarqube` | `docs/sonar/gouvernance.md`, `docs/sonar/correspondances.md` |
| `agent2dev`, `agent2test` | projets à part ; ils lisent `docs/demandes/<CLÉ>/` dans le dépôt de l'application |
| Le sel de l'instance | `<git-common-dir>/agent2prompt/sel` du dépôt de l'application : dans `.git`, jamais versionné ni poussé |
| Gemini CLI | un espace de travail sur plusieurs dossiers : `--include-directories` au lancement, ou `includeDirectories` dans ses réglages |
| Comptes lus avant ce plan | au commit `b3d1c23`, la tête de la branche principale, aucune consignation en attente : 93 pull requests, délai médian 27 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 209 points hors plan, médiane 8, lus sur 27 des 30 lignes ; 31 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune ; 7 commits refusés sur 131 contrôlés, dans 4 des 123 pull requests relevées ; fusion malgré un refus : n° 14 |

## 3. Proposition

### 3.1 Le modèle (C1, celui du développeur)

- **Les dépôts de l'application**, le back et le front, objets des tickets, restent intègres. N'y entre que le livrable de chaque ticket, le code et les tests qu'il demande, que le développeur commite lui-même.
- **Le dépôt de tickets**, un dépôt Git sur le poste, sans dépôt distant, jamais poussé (R5). Il est à la disposition de C7E pour chaque étape, de l'analyse préalable à la démonstration au demandeur. Il porte tout ce que les systèmes écrivent : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, les journaux et leurs têtes, les campagnes, le sel de l'instance, et les skills installés.
- **Gemini CLI se lance dans le dépôt de tickets**, les dépôts de l'application inclus par `includeDirectories`, dans les réglages du dépôt de tickets. Les registres s'y commitent ; les exports y lisent leur historique ; l'observatoire inscrit le dépôt de tickets comme instance ; le binôme y lit `docs/demandes/<CLÉ>/`.

### 3.2 Un dépôt de tickets par quoi (D1)

- Recommandé : **un par application**, son back et son front ensemble, comme les tickets qui les touchent.
- Autre voie : **un par dépôt de l'application**, un pour le back, un pour le front.

### 3.3 La règle (C2, à reprendre)

- Recommandé : **au noyau de l'acceptable**, ce que tous les systèmes refusent : écrire dans un dépôt de l'application autre chose que le livrable, et pousser le dépôt de tickets. Les gardes la citent ; le noyau se renforce par sa révision, sous l'avis consigné d'un examinateur indépendant (R6, R7).
- Autre voie : **dans l'orchestrateur**, qui tient le dépôt de tickets, et dans chaque skill concerné.
- Autre voie : **au contrat d'évolution**, `EVOLUTION.md`, révision 1.2.0.

### 3.4 La portée (C3, ratifiée)

Tous les skills qui écrivent dans le dépôt de l'application ou y lisent les fichiers des systèmes : `orchestrateur-c7e`, `generateur-skill-ticket`, `agent-tdd-jira`, `sonarqube`, `agent2dev` et `agent2test`, une version de chacun, et leurs guides.

### 3.5 La reprise (C4, ratifiée)

Un outil reprend, avec leur historique, les fichiers des systèmes d'un dépôt de l'application, `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, dans le dépôt de tickets, et le sel avec eux. Il ne modifie rien dans le dépôt de l'application. Il liste les chemins à en retirer : ce retrait, un commit du développeur, reste le sien.

### 3.6 Le garde-fou et la livraison

- **Vérifié** : l'installateur crée le dépôt de tickets et ses réglages. Chaque export refuse de travailler si le dépôt de tickets a un dépôt distant, ou si un dépôt de l'application suit un fichier d'un système. La recette joue des dépôts d'application d'épreuve : après l'installation, le travail et l'export, leur `git status` est vide, et leurs branches et leur historique sont inchangés.
- **Ensuite** : la mise en service de J2b reprend sur le dépôt de tickets d'une application de la mission, et la première ligne « Instances lues » peut s'en prendre.
- **Livraison**, en trois pull requests, choisies par le développeur, chacune un commit et sa consignation : 1. l'orchestrateur, la règle, le dépôt de tickets, l'export et la reprise ; 2. le générateur ; 3. `agent-tdd-jira`, `sonarqube` et le binôme ; au CHANGELOG, les décisions ratifiées de ce plan et ses comptes, lus au commit `b3d1c23`.

## 4. Limites

- La règle ne couvre que ce que font les systèmes : un commit du développeur reste le sien.
- Le dépôt de tickets n'existe que sur le poste ; un poste perdu l'emporte, et la sauvegarde reste au développeur, hors de tout dépôt distant.
- Le dépôt de tickets parle des tickets de l'application : il ne quitte pas le poste, pas plus que le magasin de l'observatoire.

## 5. Décisions ratifiées

- **C1** : le modèle du développeur, le dépôt de l'application intègre, le dépôt de tickets en local, à la disposition de C7E pour chaque étape.
- **C3 (a)** : tous les skills qui écrivent dans le dépôt de l'application.
- **C4 (b)** : une reprise outillée, le retrait du dépôt de l'application restant au développeur.
- **D1 (a)** : un dépôt de tickets par application, son back et son front ensemble.
- **C2 (b)**, contre la recommandation (a) : la règle dans l'orchestrateur, qui tient le dépôt de tickets, et reprise par chaque skill concerné.

## 6. Réalisation

### 6.1 Première livraison, pull request n° 127 (fusionnée, `0c2d0e1` ; consignation n° 128)

- `orchestrateur-c7e` 3.12.0 : D14 active, ses invariants D14.INV-1 à D14.INV-4, module `depot-tickets` ; outils `depots.mjs`, la garde, et `depot-tickets.mjs`, `creer`, `verifier`, `reprendre` ; la garde dans l'export, le kit, la garde de l'acceptable et la campagne ; D12.INV-1 à D12.INV-3 précisés ; scénarios R31 à R34 ; cinq tests de plus.
- `generateur-skill-ticket` 1.8.2 et `scenario-playwright` 1.7.2 : correctifs de références, que le contrat de version impose ; le générateur ne recopie pas encore les invariants de D14.
- Hors plan, ratifiés par la fusion :
  1. la cascade des deux correctifs ;
  2. la reprise au dernier commit, plutôt qu'avec l'historique Git : le journal est vérifié et complété depuis l'historique, et un point de reprise garde la numérotation ;
  3. la création par `depot-tickets.mjs creer`, plutôt que par l'installateur ;
  4. la garde dans chaque outil qui écrit, pas seulement dans l'export ;
  5. les formats `depots.json` et `reprise.json`, et les règles de placement ;
  6. deux entrées de la garde propres à l'orchestrateur, hors du noyau commun ;
  7. `--depot` et `dev-<nnn>-<nom>` pour le kit ;
  8. le kit des agents parallèles, réduit au nommage d'un worktree ;
  9. la consigne de la transmission, et deux mentions périmées corrigées ;
  10. le modèle `meso-contrats.md` ;
  11. l'ordre de lecture du premier lancement, inchangé ;
  12. les recettes de l'observatoire et du générateur ;
  13. le mode d'emploi de l'observatoire ;
  14. les chemins réels natifs.

### 6.2 Deuxième et troisième livraisons

À venir : le générateur ; puis `agent-tdd-jira`, `sonarqube` et le binôme, dont l'export du binôme par l'observatoire, qui écrit aujourd'hui dans le projet de l'application.
