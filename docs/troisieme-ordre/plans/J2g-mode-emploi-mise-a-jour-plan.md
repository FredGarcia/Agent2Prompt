# J2g : le mode d'emploi de la mise à jour dans Gemini CLI — plan

> **Statut** : ratifié le 2026-12-15, G1 (a), G2 (a), G3 (a), G4 (b), contre la recommandation ; réalisé, pull request n° 151, fusionnée le 2026-12-15 à 12 h 58 (`951c62d`) ; consignation, pull request n° 152, fusionnée le 2026-12-16 à 13 h 44 (`740437e`).
> **Comptes lus avant le plan** (commit `5b885b9`) : 105 pull requests, délai médian 34 min, maximum 41,1 h ; 22 reprises, 31 commits de plus ; 299 points hors plan, médiane 8, lus sur 38 des 41 lignes ; 42 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 149 ; 7 commits refusés sur 153 contrôlés, dans 4 des 145 pull requests relevées ; fusion malgré un refus : n° 14 ; au-delà du plafond : aucune ; correctifs de références : 1

## 1. Objet

Ton Gemini CLI a reçu la version de second ordre, celle d'avant le passage au troisième ordre. Ce passage a commencé avec la PR n° 71, le 24 novembre 2026.

| Skill | Second ordre | Aujourd'hui |
|---|---|---|
| orchestrateur-c7e | 3.5.3 | 3.13.0 |
| generateur-skill-ticket | 1.1.1 | 1.9.2 |
| scenario-playwright | 1.6.1 | 1.8.2 |
| agent-tdd-jira | 1.3.4 | 1.4.0 |
| sonarqube | 1.1.0 | 1.2.0 |
| java | 1.1.1 | 1.2.0 |
| analyse-projet | 1.0.2 | 1.1.0 |
| observatoire | absent | 1.18.1, niveau utilisateur seul |

Les autres skills installables n'ont pas changé : angular, skill4appli, capture-sprint-jira, explication-hote-ia et agents-paralleles-gitlab.

Aucun mode d'emploi du dépôt ne mène de cette installation à l'état courant d'un seul tenant. Les morceaux sont épars :

- la reprise, dans le mode d'emploi de l'orchestrateur ;
- le retrait des dépôts de l'application, dans le README (J2f) ;
- les arbres du générateur, dans son module d'installation ;
- le pas à pas J2b, qui reste sur le poste.

## 2. Ce que livrerait J2g

Un mode d'emploi de la mise à jour, dans l'ordre où elle se fait :

1. **Faire l'état de l'installation.**
   - Les skills, les agents et les commandes, au niveau utilisateur et dans chaque dépôt de l'application, par `--liste`.
   - Ce qu'a matérialisé l'IA : `.skills/`, le fichier de démarrage `GEMINI.md`, la commande `/c7e`.
   - Les fichiers des systèmes : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`.
2. **Mettre à jour le clone**, et vérifier Node et Gemini CLI.
3. **Créer le dépôt de tickets**, puis **reprendre** les fichiers des systèmes, que le développeur retire ensuite des dépôts de l'application par son commit.
4. **Mettre à jour les fichiers du projet** dans le dépôt de tickets, selon G3. Exemple : la section 8 de `meso-contrats.md`, sans laquelle le générateur refuse de générer.
5. **Installer les skills, les agents et les commandes**, selon G2, avec le dépôt des copies modifiées à fusionner.
6. **Placer le démarrage de l'orchestrateur dans le dépôt de tickets** : le fichier de démarrage, `/c7e`, ou `.skills/`.
7. **Sortir l'ancienne installation des dépôts de l'application** :
   - `--retirer`, par les deux installateurs ;
   - les arbres de skills de ticket, par le générateur ;
   - à la main, ce que l'IA avait matérialisé, et ses lignes d'exclusion.
8. **Recharger et vérifier.**
   - Dans Gemini CLI : `/skills reload`, `/agents reload`, `/commands reload`, `/memory show`, et la confiance du dossier.
   - Ailleurs : `depot-tickets.mjs verifier`, puis un `git status` propre dans chaque dépôt de l'application.
9. **Ensuite** : les exports et l'observatoire, par renvoi à son mode d'emploi.

S'y ajoutent les renvois du README et des modes d'emploi des skills, et la section du CHANGELOG (EV37).

## 3. Questions à ratifier

**G1. Où vit ce mode d'emploi ?**
- (a) **Recommandé.** Dans le dépôt, à part : `docs/installation/mode-emploi.md`, renvoyé par le README et par les modes d'emploi des skills.
- (b) Une section du README.
- (c) Sur le poste seulement, comme le pas à pas J2b, sans pull request.

**G2. Où s'installent les skills après la mise à jour ?**
- (a) **Recommandé.** Au niveau utilisateur, par `installer.mjs`, en une commande : tous les skills, les agents et les commandes, les mêmes pour chaque application du poste. Le dépôt de tickets ne reçoit que les fichiers du projet et le démarrage de l'orchestrateur.
- (b) Dans chaque dépôt de tickets, par `installer.mjs --workspace` : des versions propres à chaque application.
- (c) Les deux, décrits à égalité, au choix du développeur.

**G3. Les fichiers du projet, d'une version à l'autre ?**
- (a) **Recommandé.** Une table par skill, de la version de second ordre à la version courante : ce que chaque version change dans les fichiers du projet, et ce qu'il faut faire. Elle est tirée des journaux de révision.
- (b) Un renvoi aux journaux de révision seulement.

**G4. Agent2Dev et Agent2Test, systèmes construits dans leur propre projet ?**
- (a) **Recommandé.** Un court paragraphe qui renvoie à leurs modes d'emploi : leur mise à jour passe par la transmission de leur spécification, pas par Gemini CLI.
- (b) Une section complète de leur mise à jour.

## 4. Vérifications prévues

- Chaque commande du mode d'emploi jouée sur un poste d'épreuve, depuis une installation de second ordre (transmissions archivées des versions de second ordre), jusqu'à un `git status` propre dans les dépôts de l'application.
- Le vérificateur, avec `--base`.
- L'absence de nom interdit.

## 5. Réalisation

Pull request n° 151, un commit (`c605b32`), branche `docs/installation-mise-a-jour`.

- **Le mode d'emploi** : `docs/installation/mode-emploi.md`, en neuf étapes.
  - Une table par skill (section 10).
  - Agent2Dev et Agent2Test en section complète (section 11).
  - Une section « Dépannage » (section 12).
- **Épreuve** : depuis une installation de second ordre faite par les installateurs du commit `dfd697b`, chaque commande jouée, jusqu'au back propre.
- **Vérificateur avec `--base`** : 7 points hors plan, 314 lignes relisibles.

**Hors plan, à ratifier par la fusion (sept)** :

1. Un arbre produit avant le générateur 1.9.0 ne se réinstalle pas : constat de l'épreuve, pour les arbres de 1.1.1 et de 1.8.3.
2. Le mode d'emploi du générateur est corrigé dans ce sens. Son module `depot-tickets`, section 5, dit encore le contraire : c'est un écart, pour sa prochaine version.
3. `/c7e` va au niveau utilisateur.
4. Les arbres se retirent avant les skills.
5. Les renvois couvrent neuf modes d'emploi.
6. Quatre versions du README sont mises à jour.
7. Une section « Dépannage » s'ajoute.
