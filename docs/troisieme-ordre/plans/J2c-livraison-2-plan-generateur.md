# J2c, deuxième livraison : le générateur suit le dépôt de tickets — plan

> **Statut** : ratifié le 2026-12-10 : G1 (a), sa dimension D12 ; G2 (a), `depots.mjs` recopié à l'identique ; G3 (a), trois dépôts. Tel que recommandé.
> **Réalisé** le 2026-12-11 : PR n° 131, un seul commit (`05b8c07`), fusionnée à 17 h 21 (`73e8b84`) ; les treize points hors plan ratifiés par la fusion, consignés par la PR n° 132 (section 6).
> **Reporté** le 2026-12-10, après la troisième livraison : la remise à Agent2Test, `agent2test.remise/1`, contrat du binôme, suppose un seul dépôt ; elle passe d'abord multi-dépôts avec le binôme (section 7).
> **Comptes lus avant le plan** (commit `0c2d0e1`) : 94 pull requests, délai médian 29 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 209 points hors plan, médiane 8, lus sur 27 des 30 lignes ; 31 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 127 ; 7 commits refusés sur 131 contrôlés, dans 4 des 123 pull requests relevées ; fusion malgré un refus : n° 14

## 1. Objet

La première livraison a mis la règle dans l'orchestrateur 3.12.0 (D14) : « Il ne doit pas y avoir d'ajout au dépôt du client ». Le générateur de skills de ticket, en 1.8.2, suit l'orchestrateur sans appliquer la règle. Cette livraison la lui fait appliquer, conformément aux décisions de J2c :

- C3, tous les skills qui écrivent dans le dépôt de l'application ;
- C2 (b), la règle tenue par l'orchestrateur et reprise par chaque skill concerné.

## 2. Ce que le générateur écrit aujourd'hui

Tout ce qu'il écrit est sous `docs/c7e/` et `docs/demandes/` du projet, c'est-à-dire du dossier où Gemini CLI est lancé :

- l'arbre ;
- le champ d'observation et sa tête ;
- les documents de la clé, les remises, les kits et la vue ;
- le relevé et le registre d'apprentissage ;
- le journal d'enveloppes.

L'installateur des arbres écrit aussi dans `.gemini/` du projet, et masque ses fichiers à Git. Depuis 3.12.0, le projet est le dépôt de tickets. Trois choses restent pourtant hors de la règle :

1. **Aucune garde** : les outils du générateur et la boîte à outils de l'arbre écrivent dans n'importe quel dépôt, y compris un dépôt de l'application.
2. **La garde de l'arbre** (D10) ne refuse ni l'écriture dans un dépôt de l'application, ni `git remote`.
3. **Le kit dev** lit les commits du ticket dans le projet. Or ces commits sont maintenant dans les dépôts de l'application.

## 3. Ce que livre la deuxième livraison

1. **La garde du dépôt de tickets** : elle porte sur chaque outil du générateur qui écrit et sur la boîte à outils de l'arbre.
   - Outils concernés : `champ` (`deposer`), `apprentissage`, `acceptable`, `vue` (`generer`), `observation` (`exporter`), `installer-arbre` (`installer`, `retirer`).
   - Hors d'un dépôt de tickets conforme, chacun s'arrête sans rien écrire.
   - Le dossier de sortie de `generer` n'est dans aucun dépôt de l'application.
   - La garde de session de l'arbre commence par cette vérification.
2. **La garde de l'arbre** (D10) gagne deux entrées : l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable, et `git remote`. Elles ne se dérogent pas.
3. **Le kit dev** : il se lit dans le dépôt de l'application que nomme `--depot`, requis s'il y en a plusieurs. On fait un kit par dépôt, `dev-<nnn>-<nom>`, comme celui de l'orchestrateur, parce que la fabrication applique un patch à un seul dépôt et que rien ne doit changer de son côté. Le kit démo ne change pas : ses données et son nettoyage sont déjà dans le dépôt de tickets.
4. **La reprise** : rien de nouveau. L'export du générateur lit les fichiers du champ et du registre, pas l'historique Git. La reprise de l'orchestrateur recopie donc déjà tout ce qu'il faut : ces fichiers, le journal du générateur et le sel. L'export continue ensuite dans le dépôt de tickets, sans réexporter. Seule la documentation change : les arbres installés dans un dépôt de l'application s'y retirent et se réinstallent dans le dépôt de tickets.
5. **La forme de la règle dans le générateur et ses arbres** : question G1.
6. **Le code de la garde** : question G2.
7. **L'exemple du projet résolu**, aujourd'hui un seul dossier qui porte `back/`, `front/` et `docs/` : question G3.
8. **Versions** :
   - `generateur-skill-ticket` 1.9.0 ;
   - `scenario-playwright` 1.7.3, correctif de référence, imposé par le contrat de version comme en 1.7.2 ;
   - l'orchestrateur ne change pas.

## 4. Questions à ratifier

**G1. Comment le générateur reprend-il la règle ?**
- (a) **Recommandé.** Par sa propre dimension, D12, « dépôt de tickets ». Ses invariants reprennent ceux de D14 pour ses outils et pour ses arbres. Les arbres ne recopient pas les invariants de D14 de l'orchestrateur : comme pour D13, que l'arbre remplace par sa garde (D10), l'arbre applique le D12 du générateur. Les refus de l'arbre citent alors `generateur-skill-ticket:D12`.
- (b) Les arbres recopient mot pour mot les invariants de D14 de l'orchestrateur, et les outils du générateur les appliquent. Il n'y a pas de dimension nouvelle, et les refus citent `orchestrateur-c7e:D14`. Les arbres déjà produits en 1.8.2, sans D14, restent vérifiables.

**G2. Le code de la garde**
- (a) **Recommandé.** `outils/depots.mjs` de l'orchestrateur, recopié à l'identique dans la boîte à outils de l'arbre, comme `noyau.mjs` aujourd'hui. Les outils du générateur l'importent depuis le clone. La règle n'a qu'une seule mise en œuvre.
- (b) Une garde propre au générateur, écrite à part.

**G3. L'exemple du projet résolu**
- (a) **Recommandé.** Trois dépôts : le dépôt de tickets (`docs/`), le back et le front. La clôture se rejoue sur les trois, avec deux kits dev, `dev-001-back` et `dev-002-front`. C'est le plus fidèle au modèle de l'application, en deux dépôts.
- (b) Deux dépôts : le dépôt de tickets, et un seul dépôt de l'application qui porte `back/` et `front/`, avec un seul kit dev.
- (c) Inchangé, marqué comme disposition antérieure à 3.12.0, avec en plus un exemple minimal en dépôt de tickets.

## 5. Vérifié

La recette vérifie :

- **la garde des outils** : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme (dépôt distant, `depots.json` absent, ou dépôt de l'application qui suit un fichier des systèmes) ;
- **la garde de l'arbre** : elle refuse l'écriture de la fiche ou du champ dans un dépôt de l'application, ainsi que `git remote` ; le livrable reste ouvert ;
- **le kit dev** : il est lu dans le dépôt de l'application nommé, et s'écrit dans le dépôt de tickets ;
- **l'exemple** : skills de ticket d'exemple, projet résolu et rapports de contexte régénérés ;
- **l'intégrité** : le `git status` des dépôts de l'application reste vide, et leurs branches et leur historique sont inchangés.

Les projets d'épreuve de la recette du générateur deviennent des dépôts de tickets.

## 6. Réalisation

PR n° 131, un seul commit (`05b8c07`, sur `ba8d034`).

- **generateur-skill-ticket 1.9.0** : dimension D12, module `depot-tickets`, invariants D12.INV-1 à 4 ; D4.INV-2 renforcé, la remise `/2` et chaque commit dans son dépôt ; D2.INV-2 et H2 précisés ; critère P16.
- **La garde** devant `champ`, `apprentissage`, `acceptable`, `vue generer`, `observation exporter` et `installer-arbre` ; `generer` refuse une sortie dans un dépôt de l'application.
- **La garde de l'arbre** : le lieu `application-hors-livrable` et `git remote`, non dérogeables.
- **Les kits** : `kit --dev --depot <nom>`, un kit dev par dépôt touché ; le champ `depot` sur les commits du recensement dev ; la remise `agent2test.remise/2`.
- **L'exemple** : trois dépôts, `tickets/`, `back/`, `front/`, kits `dev-001-back` et `dev-002-front`.
- **orchestrateur-c7e 3.12.2** et **scenario-playwright 1.7.4** : correctifs.
- **Recettes** : générateur 411 tests (397 avant), observatoire 61, orchestrateur 37, outils 53, analyse-projet 6 ; vérificateur sans erreur ; clone en CRLF vert.

Hors plan, ratifiés par la fusion (treize points, détaillés dans la PR) :

1. l'orchestrateur en 3.12.2, que le plan disait inchangé ;
2. la garde dans les fonctions des outils ;
3. `retirer --sans-archive`, non gardé ;
4. la reprise d'un arbre ancien depuis la copie de ses transmissions ;
5. le champ `depot`, facultatif ;
6. les chemins `back/src/…` des recensements ;
7. le mode multi-dépôts choisi par la version de l'arbre ;
8. la branche du ticket dans chaque dépôt ;
9. `apprentissage clore` sur tous les dépôts ;
10. les manifestes `dev-<nnn>-<nom>.json` au champ ;
11. le contrôle de la sortie de `generer` limité aux arbres d'un dépôt de tickets ;
12. les recettes de l'observatoire et le workflow ;
13. l'en-tête de transmission et la ligne des limites de l'orchestrateur.

## 7. Couplage découvert

En préparant G3, la remise à Agent2Test et le recensement du kit dev se sont révélés liés à un seul dépôt.
- La remise, au format `agent2test.remise/1`, que définissent `agent2test` et `agent2dev`, porte une racine, un commit, une plage `main...HEAD`, et le plan à `docs/demandes/<clé>` sous cette racine.
- Le recensement du kit dev et sa vérification, `verifier-kits.mjs --depot`, lisent la branche et les commits dans le seul dépôt du projet.

Avec le dépôt de tickets, le plan est dans le dépôt de tickets et le code dans les dépôts de l'application : la remise doit changer, quelle que soit la forme de l'exemple. Décision du développeur : la troisième livraison d'abord, le binôme, `agent-tdd-jira` et `sonarqube`, avec une remise multi-dépôts et l'ancienne encore lue ; puis cette livraison, G1 à G3 tels que ratifiés, la remise produite au nouveau format.
