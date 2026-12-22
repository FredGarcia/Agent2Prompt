# J2d : la recette transverse du dépôt de tickets — plan

> **Réalisé** le 2026-12-11 : PR n° 133, un seul commit (`6fa65b4`), fusionnée à 20 h 26 (`aa3aca0`) ; les neuf points hors plan ratifiés par la fusion, consignés par la PR n° 134 (section 7).
> **Statut** : ratifié le 2026-12-11 : T1 (a), un dossier à part ; T2 (b), la démo et le pilote Sonar en plus, contre la recommandation (a) ; T3 (a), observatoire 1.16.0 ; T4 (a), le projet résolu.
> **Comptes lus avant le plan** (commit `73e8b84`) : 96 pull requests, délai médian 29 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 233 points hors plan, médiane 9, lus sur 29 des 32 lignes ; 33 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 131 ; 7 commits refusés sur 135 contrôlés, dans 4 des 127 pull requests relevées ; fusion malgré un refus : n° 14

## 1. Objet

Avec J2c, chaque système suit la règle « Il ne doit pas y avoir d'ajout au dépôt du client », et chacun a sa recette. Aucune recette ne les fait pourtant travailler ensemble sur un même dépôt de tickets, comme sur le poste :

- le dépôt de tickets que crée l'orchestrateur ;
- le générateur qui y installe ses arbres ;
- chaque système qui y exporte ;
- l'observatoire qui l'inscrit.

La recette transverse les enchaîne. À chaque étape, elle vérifie que les dépôts de l'application restent intègres.

## 2. Ce qui existe

- **Des dépôts de tickets d'épreuve séparés.** Chaque recette bâtit le sien avec ses propres aides : l'orchestrateur avec `creer`, le générateur avec `tests/depot-de-tickets.mjs`, l'observatoire avec une aide à lui.
- **Le générateur rejoue la clôture** du projet résolu, en trois dépôts, avec ses propres aides, et non avec le dépôt créé par l'orchestrateur.
- **Le binôme n'a pas de code dans ce dépôt.** Sa remise `/2` se contrôle au contrat d'Agent2Test, par le contrôle des kits du générateur. Son export, `export-binome.mjs`, est un outil de l'observatoire.
- **Constaté en préparant ce plan : deux outils de l'observatoire ne suivent pas la règle.**
  - `export-binome.mjs` (observatoire 1.15.0) écrit `docs/c7e/observations-agent2dev.jsonl` et `observations-agent2test.jsonl` dans le projet qu'on lui donne, sans aucune garde : un dépôt de l'application est accepté. Son aide dit encore « la racine du projet de l'application ».
  - `inscrire` accepte n'importe quel dépôt Git.
  - J2c n'avait couvert que les skills, d'où la question T3.

## 3. Ce que ferait la recette

Elle tourne sur un poste d'épreuve : une application en deux dépôts, `back` et `front`, à leur commit de base.

1. **L'orchestrateur** crée le dépôt de tickets, avec `depot-tickets.mjs creer`, puis le vérifie.
2. **Le générateur** produit l'arbre ABCDE-3620 hors des dépôts, puis l'installe dans le dépôt de tickets. Sa clôture s'y rejoue :
   - le champ ;
   - les commits, chacun dans son dépôt ;
   - un kit dev par dépôt, et le kit démo ;
   - la remise `/2`, contrôlée par `verifier-kits --depot`.
3. **L'orchestrateur** fait son propre kit dev, sur un autre ticket, dans le même dépôt de tickets.
4. **Chaque système exporte** : l'orchestrateur, le générateur et le binôme. Un seul sel sert à tous, dans le répertoire Git commun.
5. **L'observatoire** inscrit le dépôt de tickets dans un magasin d'épreuve, relève, puis donne sa ligne « Instances lues ».
6. **À chaque étape, les dépôts de l'application** :
   - n'ont reçu que les commits du livrable ;
   - ne contiennent aucun fichier des systèmes ;
   - ont un `git status` vide et aucun dépôt distant.

Les patchs des kits du back et du front ont l'empreinte de ceux du projet résolu.

## 4. Questions à ratifier

**T1. Où vit la recette ?**
- (a) **Recommandé.** Un dossier à part, `recettes/transverse/`, hors des spécifications, et sans version.
  - Il porte la recette et son workflow, `recette-transverse.yml`, sous Linux et sous Windows.
  - Le workflow se déclenche sur les outils des systèmes enchaînés.
  - La recette n'appartient à aucun système, et aucun ne dépend d'elle.
- (b) Dans la recette de l'observatoire, qui lit déjà tous les systèmes.
- (c) Dans la recette du générateur, qui dépend déjà de l'orchestrateur.

**T2. Jusqu'où enchaîne-t-elle ?**
- (a) **Recommandé.** Les six étapes de la section 3.
- (b) Les mêmes, plus deux étapes :
  - la démo de scenario-playwright, `demo.mjs preparer` puis `decrire`, sans navigateur ;
  - le pilote de sonarqube en recette simulée, avec `--travail` au dépôt de tickets.
- (c) Le minimum : l'orchestrateur crée le dépôt, le générateur s'y installe et se clôt.

**T3. L'export du binôme et l'inscription**
- (a) **Recommandé.** observatoire 1.16.0, avec sa propre dimension « dépôt de tickets », comme les autres systèmes.
  - `export-binome.mjs` passe la garde de l'orchestrateur, `depots.mjs`, avant d'écrire.
  - `inscrire` n'inscrit qu'un dépôt de tickets conforme.
  - La garde est importée du clone, d'où l'observatoire se lance toujours : le manifeste ne gagne aucune référence.
- (b) La recette déclare ce point comme une limite ; l'observatoire ne change pas.
- (c) Une livraison à part, après la recette.

**T4. Les données d'épreuve**
- (a) **Recommandé.** Le projet résolu du générateur, ABCDE-3620.
  - Le back et le front sont rebâtis depuis son historique versionné, et sa clôture est rejouée.
  - Un ticket de l'orchestrateur est ajouté au back.
- (b) Une application neuve et minimale, écrite pour la recette.

## 5. Vérifié

- La recette elle-même, sous Linux et sous Windows, et sur un clone en CRLF.
- Avec T3 (a) : la garde d'`export-binome` et d'`inscrire`, dans la recette de l'observatoire.
- Le vérificateur, sans erreur, et l'absence de nom interdit.

## 6. Versions

- **Avec T3 (a)** : observatoire 1.16.0. Aucune autre spécification ne change.
- **La recette** n'a pas de version.
- **Les docs** : une ligne au README pour la recette ; le mode d'emploi de l'observatoire pour l'export du binôme.

## 7. Réalisation

PR n° 133, un seul commit (`6fa65b4`, sur `73e8b84`), CI au vert : 18 contrôles, dont la recette transverse sous Linux et sous Windows, Node 22 et 24, sans étape sautée.

- **La recette** : `recettes/transverse/transverse.test.mjs`, dix tests, un par étape, environ six secondes ; `preparer.mjs` ; `LISEZMOI.md`.
- **observatoire 1.16.0** : D15, module `depot-tickets`, D15.INV-1 et D15.INV-2 ; D7.INV-2 précisé ; critère P21 ; deux tests de plus.
- **Recettes** : outils 53, observatoire 63, orchestrateur 37, analyse-projet 6, générateur 411 ; vérificateur sans erreur ; clone en CRLF vert.

Hors plan, ratifiés par la fusion (neuf points, détaillés dans la PR) :

1. `decrire` éprouvé par son refus seul, faute d'image de l'objectif au projet résolu ; `comparer` ajouté ;
2. `playwright-core` installé par `npm ci`, sans navigateur, seul accès au réseau ;
3. les étapes 4 et 6 sautées en local sans les skills matérialisés, jamais dans le workflow ;
4. la base du dépôt de tickets prise au projet résolu, son `depots.json` équivalent à celui de `creer` ;
5. les branches des tickets fusionnées à l'intégration du dépôt de tickets avant les exports ;
6. une forge nue pour le back et le front ;
7. des sources d'épreuve du binôme dans `docs/demandes/ABCDE-3620/travail/` ;
8. l'arbre copié au dossier de sa clé, dans le dépôt de tickets ;
9. D7.INV-2 précisé, et les projets d'épreuve de l'export du binôme en dépôts de tickets.
