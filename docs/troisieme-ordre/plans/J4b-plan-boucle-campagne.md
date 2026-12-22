# J4b — La boucle du deuxième couplage : plan

> **Décisions d'entrée** : L1 fusionné (PR n° 103, `a0e760e`) ; consignation n° 102 fusionnée (`10bfc9c`), n° 104 ouverte. Plan de J4 complet ratifié (C1 à C4) : J4b est la boucle, c'est-à-dire l'export de la campagne, la proposition « valeur » et son suivi.
> **Comptes du dépôt lus avant ce plan** (`observatoire.mjs depot`) : 82 pull requests, délai médian 26 min ; 21 reprises ; 118 points hors plan ratifiés, médiane 8 par pull request ; 19 consignations, délai médian 1,8 h ; en attente : n° 103, jusqu'à la fusion de la n° 104. Lecture : la médiane passe de 7 à 8, et L1 a compté dix points, surtout des détails de réalisation (noms, repli, découpage). Ce plan fixe donc d'avance les tables de correspondance, les valeurs ajoutées aux listes fermées, la numérotation et les dates, les noms des motifs et des fichiers.
> **Base** : `main` à `a0e760e`.
> **Statut** : ratifié le 2026-11-29, B1 à B4 selon les recommandations (a).

## 1. Objet

Fermer la boucle du deuxième couplage, entre description et pratique. Le verdict d'une campagne de mesure sort de son instance ; l'observatoire en tire une proposition « valeur » quand la campagne conclut sans effet observé ; la ratification décide ; une campagne sur une version qui porte la proposition en dit l'effet. Ce que le plan de J4 complet a ratifié pour J4b (section 3.3) est repris tel quel ; ce plan en fixe le détail.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Campagne (orchestrateur 3.9.0, D9) | plan scellé `orchestrateur.campagne/1`, évaluations `orchestrateur.evaluation/1`, résultat `orchestrateur.resultat/1` regénéré à l'identique ; verdict par indicateur, Q et R : `observe`, `non-observe`, `contraire`, `indecidable` ; rien avant que toutes les paires soient évaluées |
| Export de l'orchestrateur (D12) | registre des concepts et registre des écarts, dans `docs/c7e/observations-orchestrateur-c7e.jsonl` |
| Socle d'observation 1.5.0 | correspondances 6.1 à 6.8 ; ni sujet `evaluateur`, ni ancre `campagne` dans ses listes fermées |
| Observatoire 1.7.0 | propositions des sortes `retour`, `recurrence`, `invariant`, `faux-refus` ; suivi par la part d'un motif, vingt enveloppes de chaque côté ; E4 : la campagne et une proposition par signal attendent J4 complet |
| `EVOLUTION.md` § 10.8, ligne 2 | partielle ; il y manque le verdict qui sort, une proposition qui parte d'un signal, des campagnes réelles, les signaux non mesurés de `java` et d'`analyse-projet`. La proposition par signal y est attribuée à J4b, à tort : le plan de J4 complet l'a laissée hors de J4b (option C1 (c), non retenue) |

## 3. Proposition

### 3.1 Correspondance de la campagne (socle d'observation 1.6.0, section 6.9)

Une campagne close s'exporte d'un bloc (B1) : chaque évaluation donne une enveloppe par indicateur défini, et le verdict une par indicateur.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `mesure` |
|---|---|---|---|---|---|---|
| évaluation d'un ticket, pour un indicateur défini | `observation` | `OC2` ; `humain` pour une personne, `N3` pour un modèle | la condition : `avec`, `sans` | `valeur-q`, `valeur-r` | `evaluateur` (une personne), `observateur-externe` (un modèle) | `milliemes` : l'indicateur, de 0 à 1000 |
| verdict d'un indicateur | `observation` | `OC2`, `N2` | `observe`, `non-observe`, `contraire`, `indecidable` | `valeur-q`, `valeur-r` | `agent:orchestrateur-c7e` | `paires-evaluees` : les paires où l'indicateur est défini des deux côtés |

- `systeme` : `orchestrateur-c7e`, à la version de la méthode que porte le plan (`methode`), comme le binôme exporte à la version de sa source.
- `source` : format `orchestrateur.evaluation/1` ou `orchestrateur.resultat/1` ; `journal`, l'empreinte salée du nom de la campagne ; `numero`, pour une évaluation, le rang de son ticket dans le plan (paire *i* : 2*i* − 1 pour le ticket traité avec la méthode, 2*i* pour celui traité sans), pour un verdict, 1 pour Q et 2 pour R. Les deux enveloppes d'une évaluation partagent sa source et se distinguent par leur motif.
- `date` : celle de l'évaluation ; pour un verdict, celle de la dernière évaluation de la campagne ; bornée par la ligne précédente, comme partout.
- `ancre` : `{ "nature": "campagne", "ref": … }`, l'empreinte salée du nom de la campagne.
- `cible` : `instance` pour une évaluation, `specification` pour un verdict. Aucun `invariant`, aucune `decision`, aucune `profondeur` : une enveloppe de campagne ne fait ni retour, ni récurrence, ni écart.
- Ne sortent pas : les clés des tickets, les paires, la complexité et la criticité, le nom ou le modèle d'un évaluateur, les comptes `n/d`, le texte des évaluations, la ratification du plan.
- Valeurs ajoutées aux listes fermées : `evaluateur` au sujet, `campagne` à la nature d'une ancre. Version mineure (section 7 du socle) ; invariants inchangés, leur section devenue 6.10.

### 3.2 Export (orchestrateur 3.10.0, D12)

- L'export lit les campagnes au dernier commit de la branche d'intégration, comme le registre des écarts, et les contrôle avec les règles de `campagne.mjs`. Une campagne est close quand son plan est ratifié, chaque ticket évalué et `resultat.md` identique à sa regénération ; elle s'exporte alors d'un bloc, évaluations puis verdicts. Une campagne en cours ne sort pas : `etat` la dit en cours.
- Une campagne exportée qui change ensuite arrête l'export, sans rien écrire (D12.INV-3).
- Fusion par date avec les deux registres ; à date égale, le registre des concepts passe d'abord, puis celui des écarts, puis les campagnes, dans l'ordre de leurs noms.
- Invariant nouveau, D12.INV-4 : une campagne ne sort qu'une fois close, toutes ses évaluations et ses verdicts ensemble, sans clé de ticket, ni nom ni modèle d'évaluateur ; une campagne en cours ne laisse rien voir de ses signes. Le point d'extension E6 cite le socle 1.6.0 et les campagnes.

### 3.3 Confrontation des campagnes (observatoire 1.8.0, D14)

- Module `campagnes`, dimension D14, à l'ordre OC3. `confronter` gagne une rubrique `campagnes` : par instance et par campagne, sa référence tronquée, la version de la méthode, le nombre d'évaluations, et par indicateur le verdict et les paires évaluées.
- Candidat « valeur » (C4) : un verdict `non-observe` ou `contraire` fait un candidat, de sorte `valeur`, système `orchestrateur-c7e`, motif celui de l'indicateur, versions celles des méthodes évaluées, dès une instance. Un verdict `observe` ou `indecidable` n'en fait pas.
- Proposition (D4) : `AAAA-MM-JJ-orchestrateur-c7e-valeur-q.md`, sans profondeur ni invariant ; le corps rappelle le verdict et ses nombres, et que la valeur reste une hypothèse (orchestrateur, D7.INV-1). Granularité et retour d'une proposition refusée : B2.
- Suivi (D5) : l'effet d'une proposition « valeur » ratifiée en version V se lit dans le verdict, au même motif, d'une campagne close sur une version de la méthode égale ou postérieure à V ; la règle exacte, B3. Invariant D5.INV-2.
- Relevé (D1) : les valeurs nouvelles des listes du socle sont acceptées. E4 : la campagne fait ses propositions ; la proposition par signal, selon B4.

### 3.4 Viabilité (`EVOLUTION.md`, section 10.8)

Ligne 2 selon B4 ; preuves nouvelles : `orchestrateur-c7e:D12.INV-4`, `observatoire:D14.INV-1`, `observatoire:D5.INV-2`. La campagne réelle reste dans « ce qui manque ».

### 3.5 Recette

- Orchestrateur : dans un projet temporaire, une campagne d'épreuve close et une en cours. L'export n'émet que la close, d'un bloc, identique octet pour octet d'un export à l'autre ; aucun nom, aucune clé, aucun modèle n'en sort ; une évaluation changée après l'export l'arrête ; l'ordre et le niveau suivent l'évaluateur.
- Observatoire : relevé des valeurs nouvelles ; rubrique `campagnes` ; candidat « valeur » sur `non-observe` et `contraire`, aucun sur `observe` et `indecidable` ; proposition au format ; suivi d'une proposition ratifiée.
- Mutations sur chaque règle nouvelle, copie en fins de ligne CRLF.

## 4. Versions

socle-observation 1.6.0 ; orchestrateur-c7e 3.10.0, l'export, le socle inclus ; observatoire 1.8.0 ; generateur-skill-ticket 1.7.1, le socle inclus et l'orchestrateur référencé, arbres d'exemple régénérés ; `EVOLUTION.md` § 10.8 ; README, modes d'emploi de l'orchestrateur, de l'observatoire et du générateur, CHANGELOG, glossaire, transmissions.

## 5. Limites

- La campagne se joue sur le poste, sur de vrais tickets : le dépôt prouve son protocole et ses outils sur des campagnes d'épreuve.
- Une proposition « valeur » part d'une seule instance (C4), donc d'un seul jeu de tickets.
- Le modèle d'un évaluateur se déclare sans se prouver, et ne sort pas.
- T, C et A restent hors du verdict ; un seul sujet ratifie.

## 6. Décisions à ratifier

| Id | Question | Options | Recommandé |
|---|---|---|---|
| B1 | Moment de l'export | (a) à la clôture, évaluations et verdicts d'un bloc ; (b) chaque évaluation dès qu'elle est commitée, les verdicts à la clôture ; (c) les verdicts seuls, à la clôture | (a) : exportées au fil de l'eau, les évaluations laisseraient lire les signes avant la fin, l'arrêt opportun que la campagne interdit |
| B2 | Proposition « valeur » | (a) une par indicateur sans effet observé ; refusée, elle revient avec une campagne nouvelle ; (b) une par campagne, Q et R ensemble ; (c) une par indicateur ; refusée, elle ne revient qu'avec une instance nouvelle, comme les autres sortes | (a) : Q et R se corrigent séparément, et une instance suffit (C4), donc une campagne nouvelle est la preuve nouvelle |
| B3 | Suivi | (a) le premier verdict décisif, dix paires au moins, d'une campagne close sur une version qui porte la proposition ; indécidable avant ; (b) le verdict de la première telle campagne, même indécidable ; (c) le dernier verdict décisif | (a) : un verdict indécidable ne dit rien, il ne doit pas clore le suivi |
| B4 | Ligne 2 de la viabilité | (a) prouvée par la boucle de la campagne, les signaux restant des comptes, limite déclarée ; (b) J4b ajoute aussi une proposition par signal, avec ses seuils ; (c) partielle tant qu'aucune proposition ne part d'un signal | (a) : c'est ce que le plan de J4 complet a ratifié (sections 3.3 et 5) |

## 7. Réalisation

PR n° 105, `socle-observation` 1.6.0, `orchestrateur-c7e` 3.10.0, `observatoire` 1.8.0, `generateur-skill-ticket` 1.7.1, en un commit (`9e9989e`), CI au vert. La ligne du couplage 2 d'`EVOLUTION.md`, section 10.8, passe à prouvé, avec les trois preuves du plan.

Points au-delà du plan, à ratifier par la fusion (six) : les registres de l'orchestrateur refusent une ancre `campagne` et une mesure ; `etat` dit chaque campagne, plan non ratifié, en cours avec son avancement, résultat à écrire, fautive, close, exportée ou non, et seules les fautives arrêtent l'export ; une campagne fautive est une source illisible ; une campagne exportée qui n'est plus close, ou a disparu, arrête l'export ; une phrase du § 8 de l'orchestrateur dit l'export, recopiée dans les feuilles, +162 et +156 tokens (214 216 et 126 766, 31 % et 30 % sous le lot 7) ; D4.INV-2 étendu à la campagne nouvelle, critère P14 et limites déclarées de l'observatoire.

Vérifications : vérificateur sans erreur ; recettes au vert (orchestrateur 23 dont 5 nouveaux, observatoire 39 dont 3 nouveaux, générateur 366, vérificateur 16, installateur 32) ; 35 mutations sur 35 relevées, après deux renforts de la recette, la date d'un verdict avant la borne et le plan non ratifié ; copie CRLF au vert.

