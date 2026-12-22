# L1 — Les lectures utiles : plan

> **Décisions d'entrée** : J4a fusionné (PR n° 101, `a5fc4f5`), consignation n° 102 ouverte. Principe posé par le développeur : chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre. Jalon du générateur, hors de la trajectoire du troisième ordre ; mené avant J4b, qui ne touche pas aux arbres, sauf avis contraire.
> **Comptes du dépôt lus avant ce plan** (`observatoire.mjs depot`) : 81 pull requests, délai médian 27 min ; 21 reprises ; 108 points hors plan ratifiés, médiane 7 par pull request ; 18 consignations, délai médian 1,6 h ; en attente : n° 101. Lecture : la médiane de sept points hors plan reste haute ; ce plan fixe d'avance les fichiers, les mécanismes et les critères.
> **Base** : `main` à `a5fc4f5`.
> **Statut** : ratifié, L1 à L4 selon les recommandations (a) ; réalisé, PR n° 103 ouverte (générateur 1.7.0).

## 1. Objet

Appliquer aux arbres de skills de ticket le principe posé : chaque contexte, session de nœud, agent de couche, sous-agent de rôle ou observateur, charge ce qu'il applique ou ce qu'il juge, et rien d'autre. L'auto-amélioration n'en dépend pas : elle passe par les observateurs d'ordre 2 et 3 et le registre d'apprentissage, qui gardent leurs lectures. Ce qui part, ce sont les chargements sans usage, qui diluent l'attention du modèle et coûtent des tokens. Effet attendu : une vraie marge sous le critère de contexte de 1.0.1, aujourd'hui à 10,7 % et 10,5 % de baisse pour un seuil à 10 %.

## 2. Ce qui se charge sans s'appliquer

Relevé dans les rapports de contexte d'ABCDE-3620 et d'ABCDE-3512, générateur 1.6.0.

| Fichier | Qui le charge | Ce qu'il applique ou juge |
|---|---|---|
| invariants du projet, `docs/c7e/meso-contrats.md`, 15 638 caractères, en entier | chaque session de nœud et chaque agent de couche : 8 contextes dans ABCDE-3620, 4 dans ABCDE-3512 | sa couche (§ 1 persistance, § 2 interface, § 3 back, § 4 front) et les transverses (§ 5, § 6) ; un nœud composé ou la racine, qui ne codent pas, les seuls transverses |
| socle back-front, 18 578 caractères | chaque agent de couche | les sections de sa couche ; jamais le registre, l'évolution ni le journal du socle |
| référentiel `java.md` ou `angular.md`, 13 720 caractères | agents de couche et relecteurs | ses « Versions cibles » et « Invariants », 4 857 caractères pour Java : ce que le générateur déclare déjà en hériter |
| `sonarqube.md`, 21 781 caractères, et l'examen local | le sous-agent qualité de chaque feuille | l'examen local et les invariants ; jamais le journal, le registre ni les missions hors examen |
| `analyse-projet.md`, 10 017 caractères | le sous-agent analyste de chaque feuille | la cartographie et les invariants |
| revues Java et Angular | le relecteur de chaque feuille, les deux | la revue de la pile de sa feuille |
| module `vue`, 5 384 caractères | sept contextes : nœuds, agents, observateurs | la section « Commandes », pour qui ne fait que déposer ou lire une vue |
| fichier Gherkin, en entier | chaque feuille et ses agents : 6 contextes | les scénarios qui portent l'étiquette de ses couches |
| point d'entrée d'agent-tdd-jira, 30 366 caractères | le rédacteur de la racine | les sections de méthode que cite déjà le module `documents` |

## 3. Proposition

### 3.1 Portée (L1)

Tous les contextes et tous les fichiers du tableau. L'héritage des invariants de l'orchestrateur reste tel quel : chaque skill garde son module `invariants` entier, révisé en 1.6.0, sans nouveau découpage.

### 3.2 Mécanisme (L2)

- **Copies du skill** (socle, référentiels de la pile, références des rôles, module `vue`, agent-tdd-jira) : des extraits écrits à la génération, une section ou un groupe de sections par fichier, sous un nom qui dit leur contenu, par exemple `socle/couche-persistance.md` ou `references/java-invariants.md`. Le contrôle d'héritage les vérifie mot pour mot, comme les sections de la méthode (règle H3). La copie entière reste dans le skill, pour qui en a besoin, sans plus être chargée par défaut.
- **Documents vivants du projet** (invariants du projet, fichier Gherkin), qui changent après la génération : une commande de la boîte à outils de la racine les extrait à la demande, depuis la copie du projet, qui fait foi. Par exemple `invariants.mjs sections --couche persistance`, ou `--transverses` pour un nœud composé ; et l'extraction des scénarios aux étiquettes des couches d'une feuille. Une copie du projet qui n'a plus les sections numérotées du modèle de l'orchestrateur se charge en entier, avec un avertissement.
- **Consignes** : chaque ordre de lecture cite l'extrait ou la commande, jamais le fichier entier quand une partie suffit. Une citation de sections dans un fichier entier ne garantit rien : un agent qui lit un fichier le charge en général en entier.
- **Mesure** : `mesurer-contexte.mjs` compte les extraits comme des fichiers et calcule la sortie des nouvelles commandes, comme il le fait déjà pour la vue d'un nœud. Sa section « Relectures » devient « Lectures répétées », pour lever l'ambiguïté avec une relecture du travail.

### 3.3 Critère (L3)

- Le critère de 1.0.1 reste le plancher, au moins 10 % de baisse depuis le lot 7 : la marge gagnée sert aux versions suivantes de l'orchestrateur, comme l'activation de l'acceptable (D13).
- Un critère nouveau, P14 : aucun contexte d'un arbre d'exemple ne charge une section qu'il n'applique ni ne juge. La recette le vérifie sur les rapports : couches, nature du nœud et rôle de chaque contexte, confrontés aux sections qu'il charge.

### 3.4 Profondeur (L4)

Une recommandation au mode d'emploi : deux niveaux de sous-tickets au plus, quand le ticket le permet ; chaque nœud composé coûte une session. Le générateur ne plafonne rien : le découpage vient du ticket.

## 4. Effet estimé

Sur ABCDE-3620, à mesurer : invariants du projet, 15 000 à 18 000 tokens ; référentiels de la pile, 10 000 à 13 000 ; références des rôles, 12 000 à 15 000 ; socle, 6 000 à 7 000 ; module `vue`, 5 000 à 6 000 ; rédacteur, 6 000 à 8 000 ; scénarios, 2 000 à 3 000. En tout, 55 000 à 70 000 tokens : la baisse depuis le lot 7 passerait d'environ 10,7 % à 28 à 33 %. ABCDE-3512 suit dans la même proportion. Les arbres d'exemple gardent leur découpage : la comparaison au lot 7 reste juste.

## 5. Versions

generateur-skill-ticket 1.7.0 : fabrique, extraits, commandes de la boîte à outils, contrôle d'héritage, outil de mesure, recette ; arbres d'exemple régénérés, rapports de contexte à jour ; mode d'emploi. Aucune autre spécification ne change : les extraits se tirent des sources aux versions épinglées.

## 6. Limites

- Les extraits du projet supposent la numérotation du modèle de l'orchestrateur ; sinon, la copie entière se charge, avec un avertissement.
- Un agent qui a besoin d'une section hors de son extrait peut toujours lire la copie entière : le principe borne ce que la consigne fait charger, pas ce que l'agent peut lire.
- Les estimations se vérifient à la mesure : la recette tranchera.

## 7. Décisions à ratifier

| Id | Question | Options | Recommandé |
|---|---|---|---|
| L1 | Portée | (a) tous les contextes, tous les fichiers, sans retoucher l'héritage des invariants de l'orchestrateur ; (b) les mêmes, plus les invariants de l'orchestrateur par nature de nœud ; (c) les seules lectures répétées | (a) |
| L2 | Mécanisme | (a) extraits générés pour les copies du skill, commande d'extraction pour les documents vivants du projet ; (b) sections citées dans les consignes, fichiers entiers ; (c) découper les sources elles-mêmes, dans leurs spécifications | (a) |
| L3 | Critère | (a) le plancher de 1.0.1 gardé, et le critère P14 du principe ; (b) en plus, un cliquet à la baisse obtenue, moins une marge ; (c) le plancher seul | (a) |
| L4 | Profondeur | (a) recommandation au mode d'emploi, deux niveaux au plus ; (b) profondeur maximale réglable dans le générateur ; (c) rien | (a) |

## 8. Réalisation

PR n° 103, `generateur-skill-ticket` 1.7.0, CI au vert. Effet mesuré, rapports de contexte régénérés :

| Arbre | 1.6.0 | 1.7.0 | Baisse depuis le lot 7 |
|---|---|---|---|
| ABCDE-3620 | 277 845 tokens | 214 054 tokens | 31 % (au lieu de 10,7 %) |
| ABCDE-3512 | 160 969 tokens | 126 610 tokens | 30 % (au lieu de 10,5 %) |

Lectures répétées : 38 % et 35 % de la somme, au lieu de 48 % et 44 %. Estimation du plan, 28 à 33 % : tenue.

Points au-delà du plan, à ratifier par la fusion (dix) : étapes de trois modules d'agent-tdd-jira pour le rédacteur ; § 3 « Instance ciblée » dans l'extrait de sonarqube ; modèle du registre des écarts pour toute session, sans option `--transverses` ; `vue-noeud` avec les états et les marques, la vue et le champ entiers gardés par la racine et les observateurs ; vue d'ensemble dans chaque extrait du socle, SC7 gardé pour le back et le front ; chemin à compléter du relecteur, résolu par la mesure ; repli par `sections --projet` ; extraction des scénarios bloc par bloc ; invariant D7.INV-3 et D2.INV-2 précisé ; noms des extraits.

Vérifications : vérificateur sans erreur ; recettes au vert (générateur 366 dont 13 nouveaux, vérificateur 16, observatoire 36, orchestrateur 18, installateur 32) ; 32 mutations sur 32 relevées ; copie CRLF au vert.
