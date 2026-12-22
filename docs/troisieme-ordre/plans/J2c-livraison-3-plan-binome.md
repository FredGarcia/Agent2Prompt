# J2c, troisième livraison avant la deuxième : le binôme, agent-tdd-jira et sonarqube suivent le dépôt de tickets — plan

> **Statut** : ratifié le 2026-12-10 : L1 (a), tous les dépôts de l'application, chacun avec son commit ; L2 (b), tout sous `docs/demandes/<CLÉ>/`, versionné, le travail compris, contre la recommandation (a) ; L3 (a), une dimension « dépôt de tickets » dans chaque skill qui écrit.
> **Comptes lus avant le plan** (commit `0c2d0e1`) : 94 pull requests, délai médian 29 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 209 points hors plan, médiane 8, lus sur 27 des 30 lignes ; 31 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 127 ; 7 commits refusés sur 131 contrôlés, dans 4 des 123 pull requests relevées ; fusion malgré un refus : n° 14

## 1. Objet

Cette livraison passe avant celle du générateur (décision du 2026-12-10) : la remise à Agent2Test doit d'abord devenir multi-dépôts, avec le binôme qui la définit. Elle applique aussi C3 aux trois autres skills qui écrivent dans le dépôt de l'application, et C2 (b) : chacun reprend la règle de l'orchestrateur, « Il ne doit pas y avoir d'ajout au dépôt du client ».

Ces quatre spécifications n'ont ni outils ni recette dans le dépôt : la livraison est de texte, versions et transmissions.

## 2. Ce que chacun écrit aujourd'hui

| Skill | Dans le dépôt de l'application | La remise |
|---|---|---|
| `agent2test` 1.7.1 | rien : il tourne dans son propre projet, et son scan ne crée ni ne modifie aucun fichier du projet de l'application (D5.INV-1) | la lit, au format fermé `agent2test.remise/1` : une racine, un commit, une plage `main...HEAD`, le plan à `docs/demandes/<CLÉ>` sous cette racine (D24.INV-3) |
| `agent2dev` 1.5.1 | le code de la demande, son livrable ; en mode parallèle, ses fichiers de travail dans `travail/` du worktree (D5.INV-1) | la produit, au même format (modules `binome` et `echange`) |
| `agent-tdd-jira` 1.3.12 | le code, par le cycle TDD, son livrable ; le plan, `docs/demandes/<CLÉ>/us.md`, le fichier Gherkin et `suivi.md` ; ses fichiers de travail dans `travail/<CLÉ>/` (D9) | la rédige en texte pour le développeur : un commit, une plage (module `binome-agent2test`) |
| `sonarqube` 1.1.1 | `docs/sonar/` et `.sonar-local/` ; la configuration de l'analyse, `sonar-project.properties` et `.gitlab-ci.yml`, quand le ticket la demande | — |

Avec le dépôt de tickets, le plan est dans le dépôt de tickets et le code dans les dépôts de l'application : une remise à une seule racine ne peut plus être juste.

## 3. Ce que livre la troisième livraison

1. **La remise multi-dépôts** : `agent2test.remise/2`.
   - Elle nomme le dépôt de tickets, sa racine et son commit ; le plan y est, ses sources à leurs empreintes.
   - Elle nomme les dépôts de l'application, selon L1.
   - Agent2Test retrouve chaque racine par son commit, parmi les racines admises, comme il le fait aujourd'hui. Chaque dépôt de l'application doit avoir pour `HEAD` le commit remis, sans fichier suivi modifié.
   - `agent2test.remise/1` reste lue, avec ses contrôles inchangés.
   - Agent2Dev produit la `/2` depuis un dépôt de tickets ; agent-tdd-jira rédige sa remise en texte de la même façon, un commit par dépôt.
2. **Les fichiers de travail et de suivi vont au dépôt de tickets**, selon L2 : le plan et le suivi d'agent-tdd-jira, les fichiers de travail d'Agent2Dev et d'agent-tdd-jira, `docs/sonar/` et `.sonar-local/` de sonarqube.
3. **Le code reste le livrable**, sur la branche du ticket de chaque dépôt de l'application qu'il touche. La configuration de l'analyse Sonar aussi, quand le ticket la demande.
4. **La forme de la règle dans chaque skill** : question L3. Hors d'un dépôt de tickets, chacun s'arrête avant d'écrire.
5. **Versions** :
   - `agent2test` 1.8.0, `agent2dev` 1.6.0, `agent-tdd-jira` 1.4.0, `sonarqube` 1.2.0 ;
   - correctifs de références, imposés par le contrat de version : `orchestrateur-c7e` 3.12.1, qui référence agent-tdd-jira, `generateur-skill-ticket` 1.8.3, `scenario-playwright` 1.7.3. Le générateur produit encore la `/1`, que lit Agent2Test, jusqu'à la deuxième livraison.

## 4. Questions à ratifier

**L1. Quels dépôts de l'application la remise nomme-t-elle ?**
- (a) **Recommandé.** Tous les dépôts de l'application, chacun avec son commit, et la plage de changements pour ceux que le ticket touche. L'application tourne entière : la campagne se rejoue à l'identique.
- (b) Seuls les dépôts que le ticket touche.

**L2. Où vont les fichiers de travail ?**
- (a) **Recommandé.** Aux mêmes chemins, dans le dépôt de tickets : `travail/<CLÉ>/`, masqué à Git comme aujourd'hui ; `docs/demandes/<CLÉ>/`, `docs/sonar/` et `.sonar-local/`, versionnés ou masqués comme aujourd'hui.
- (b) Tout sous `docs/demandes/<CLÉ>/`, versionné, le travail compris.

**L3. Comment chaque skill reprend-il la règle ?**
- (a) **Recommandé.** Une dimension « dépôt de tickets » dans chaque skill qui écrit, `agent2dev`, `agent-tdd-jira` et `sonarqube`, comme le D12 du générateur. `agent2test`, qui n'écrit rien dans l'application, ne gagne que la remise multi-dépôts.
- (b) Un invariant de plus dans la dimension de chacun qui écrit, sans dimension nouvelle.

## 5. Vérifié

- Le vérificateur passe : versions, références, transmissions fidèles.
- Les recettes de l'orchestrateur, du générateur et de scenario-playwright passent, avec leurs exemples et empreintes régénérés.
- Le schéma `agent2test.remise/2` est donné en entier, avec un exemple, à côté de la `/1`.
- Aucun nom interdit.

## 6. Réalisation

### Pull request n° 129 (fusionnée, `b32aed3` ; consignation n° 130)

- `agent2test` 1.7.2 : la remise `agent2test.remise/2`, la `/1` encore lue ; `racineTickets` au profil ; scénarios EC10 à EC12.
- `agent2dev` 1.6.0 : D29 ; `agent-tdd-jira` 1.4.0 : D11 ; `sonarqube` 1.2.0 : D11, le pilote avec `--travail` et le scénario P27.
- Correctifs de références : `orchestrateur-c7e` 3.12.1, `generateur-skill-ticket` 1.8.3, `scenario-playwright` 1.7.3.
- Hors plan, ratifiés par la fusion :
  1. agent2test en 1.7.2 plutôt qu'en 1.8.0, selon EV7 ;
  2. la forme de la `/2` ;
  3. le journal de tests inchangé ;
  4. `racineTickets` ;
  5. agent2dev : `depotDeTickets`, et le travail au dépôt de tickets dans les deux modes ;
  6. agent-tdd-jira : les scripts par demande ;
  7. sonarqube : la gouvernance dans `docs/sonar/`, et `.sonar-local/` gardé sans `--travail` ;
  8. les invariants réécrits sans relâchement ;
  9. l'épingle sonarqube du générateur ;
  10. les modes d'emploi.
