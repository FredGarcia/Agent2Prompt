# J4 complet — la boucle du deuxième couplage : plan

> **Décisions d'entrée** : J6 fusionné (PR n° 99, `c5d14a3`) ; consignation n° 98 fusionnée, n° 100 ouverte ; suite de J6 choisie par le développeur : J4 complet.
> **Comptes du dépôt lus avant ce plan** (`observatoire.mjs depot`) : 80 pull requests, délai médian 26 min, maximum 16,7 h ; 21 reprises ; 100 points hors plan ratifiés, médiane 7 par pull request ; 17 consignations, délai médian 1,5 h. Lecture : sept points hors plan par pull request en médiane, ce sont des plans qui laissent beaucoup à la réalisation. Celui-ci fixe donc d'avance les formats, les seuils et la règle de conclusion.
> **Base** : `main` à `c5d14a3`.
> **Statut** : ratifié le 2026-11-28, C1 à C4, (a), (c), (a), (a), selon les recommandations. J4a réalisé dans la PR n° 101, fusionnée (`a5fc4f5`), ses huit points au-delà du plan ratifiés par la fusion et consignés par la PR n° 102 ; J4b à suivre.

## 1. Objet

Fermer la boucle du deuxième couplage, entre description et pratique, que la section 10.8 d'`EVOLUTION.md` déclare partielle. La méthode C7E annonce une valeur : qualité, maîtrise des risques, capitalisation. Cette valeur reste une hypothèse (orchestrateur, D7.INV-1). La campagne de mesure, réservée depuis 3.1 (D9), la confronte à la pratique, avec un évaluateur indépendant. Son verdict sort de l'instance ; l'observatoire en tire une proposition ; la ratification décide ; la campagne suivante dit l'effet.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Orchestrateur 3.8.7 | D7 : indice V, somme pondérée de Q, R, T, C et A ; chaque fiche consigne ses indicateurs, en texte (E1) ; toute valeur annoncée est étiquetée « hypothèse » (D7.INV-1) |
| Campagne, D9 réservée | au moins dix tickets comparables, avec et sans la méthode ; un évaluateur indépendant de l'équipe et de l'IA ; sans double comptage ; résultat publié avec sa méthode, ses limites et ses données ; promotions et retraits du registre des concepts par revue humaine |
| Export de l'orchestrateur | D12 : registre des concepts et registre des écarts, dans son journal d'enveloppes, sous le sel de l'instance |
| Socle d'observation 1.5.0 | champ `mesure`, `{ nom, valeur }`, un entier ; correspondances 6.1 à 6.8 ; sujet `observateur-externe` |
| Observatoire 1.7.0 | D10 : deux signaux du binôme comptés, sans proposition ; E4 : « une proposition par signal, et la campagne de mesure de l'orchestrateur, avec un évaluateur indépendant, attendent J4 complet » ; D5 : effet mesuré dans les enveloppes |
| Indépendance | J5 : l'examinateur sur un autre modèle (D11, D28) ; J5c : le modèle de l'ordre 3 inscrit, refusé s'il retombe sur la session |
| Difficulté | T, C et A n'existent qu'avec une fiche ; les indicateurs d'une fiche sont une auto-évaluation de l'équipe et de l'IA |
| Dépendance | le générateur épingle l'orchestrateur 3.8.7 : toute version de l'orchestrateur le fait suivre |

## 3. Proposition

### 3.1 Deux jalons (C1)

- **J4a, la campagne** : orchestrateur 3.9.0, D9 active ; correctif du générateur, qui le référence.
- **J4b, la boucle** : socle d'observation 1.6.0, correspondance de la campagne ; export de l'orchestrateur ; observatoire 1.8.0, la proposition « valeur » et son suivi ; `EVOLUTION.md` § 10.8, ligne 2 revue ; correctifs qui suivent le socle.

### 3.2 La campagne (J4a)

- **Plan préenregistré** : `docs/c7e/campagnes/<nom>/plan.json`, au format fermé `orchestrateur.campagne/1`. Il porte :
  - les paires de tickets comparables en complexité et en criticité : dans chaque paire, l'un est traité avec la méthode, l'autre sans ;
  - les modèles qui traitent les tickets, et la version de la méthode ;
  - la ratification du développeur, nom et date, avant la première évaluation.
  Après la ratification, aucune paire ne s'ajoute ni ne se retire : pas de choix a posteriori.
- **Évaluation par ticket** : `docs/c7e/campagnes/<nom>/evaluations/<CLÉ>.md`, au format fermé `orchestrateur.evaluation/1`. Elle porte la paire, la condition, l'évaluateur, et les comptes de Q et de R : conventions respectées et applicables, cas limites couverts et identifiés, dépendances couvertes et identifiées. Ces comptes sont mesurés sur ce qui a été livré (code, tests, pull request), jamais lus dans la fiche.
- **Indépendance** (C2) : l'évaluateur n'a traité aucun ticket de la campagne. Un modèle évaluateur diffère de chaque modèle qui en a traité un ; une personne évaluatrice n'est pas le développeur qui les a traités.
- **Verdict** (C3) : pour chaque paire, le signe de la différence, en Q et en R ; égalités écartées.
  - Effet observé quand la méthode l'emporte dans assez de paires pour que le hasard ne l'explique qu'à moins de 5 % : test du signe exact, unilatéral, par exemple 9 paires sur 10, 10 sur 12.
  - Contraire dans l'autre sens ; non observé sinon ; indécidable sous dix paires évaluées.
  - V se calcule toujours pour les fiches et se rapporte, sans entrer dans le verdict.
- **Outil** `outils/campagne.mjs` :
  - `verifier` contrôle les formats, la ratification du plan avant les évaluations, l'indépendance et les paires complètes ;
  - `mesurer [--json]` rend les comptes, les signes et le verdict ; avec `--ecrire`, il écrit `resultat.md`, avec sa méthode, ses limites et ses données, que le développeur versionne. L'outil ne commite rien.
- **D7.INV-1 révisé** : une valeur ne s'annonce acquise qu'avec une campagne conclue, effet observé, citée avec sa méthode, ses limites et ses données ; sinon, elle reste une « hypothèse ». Le scénario R9 suit.
- **Registre des concepts** : le résultat éclaire les promotions et les retraits, par revue humaine (D6), sans rien d'automatique.

### 3.3 La boucle (J4b)

- **Export** :
  - chaque évaluation donne deux enveloppes, une par indicateur : une observation de l'évaluateur, sujet `evaluateur` pour une personne ou `observateur-externe` pour un modèle, de nature la condition, avec sa mesure en millièmes ;
  - le verdict donne une enveloppe, de nature `observe`, `non-observe`, `contraire` ou `indecidable` ;
  - l'ancre est la campagne, par l'empreinte salée de son nom ; aucune clé de ticket ne sort en clair.
- **Proposition** (C4) : une campagne conclue sans effet observé (non observé ou contraire) fait un candidat « valeur », proposé à l'orchestrateur à sa version courante, dès une instance. Un effet observé n'en fait pas.
- **Suivi** : l'effet d'une proposition « valeur » ratifiée, c'est le verdict de la première campagne conclue sur une version qui la porte.
- **Viabilité** : la ligne 2 de la section 10.8 passe à « prouvé » si chaque maillon a ses invariants testés ; la campagne réelle reste dans « ce qui manque ».

## 4. Versions

- J4a : orchestrateur-c7e 3.9.0 ; generateur-skill-ticket 1.5.1, référence à l'orchestrateur et arbres d'exemple régénérés.
- J4b : socle-observation 1.6.0 ; orchestrateur-c7e 3.10.0, l'export ; observatoire 1.8.0 ; generateur-skill-ticket 1.5.2, socle inclus ; `EVOLUTION.md` § 10.5 et § 10.8.

## 5. Limites

- La campagne elle-même se joue sur le poste, sur de vrais tickets : le dépôt prouve son protocole et ses outils sur des campagnes d'épreuve.
- Un même ticket ne se traite pas deux fois de façon indépendante : une paire rapproche deux tickets comparables, jamais le même.
- Le modèle d'un évaluateur se déclare sans se prouver, comme celui d'un examinateur (observatoire, E2).
- T, C et A restent hors du verdict ; les signaux du binôme restent des comptes (option C1 (c) pour aller plus loin).
- Un seul sujet ratifie.

## 6. Décisions à ratifier

| Id | Question | Options | Recommandé | Ratifié |
|---|---|---|---|---|
| C1 | Découpage | (a) deux jalons, J4a la campagne, J4b la boucle ; (b) un seul jalon ; (c) trois, avec J4c la proposition par signal pour les signaux du binôme | (a) | (a) |
| C2 | Évaluateur indépendant | (a) un observateur sur un autre modèle, comme l'examen de J5 ; (b) une personne distincte du développeur ; (c) l'un ou l'autre, rôle et modèle consignés à chaque évaluation | (c) | (c) |
| C3 | Mesure | (a) Q et R, mesurés par l'évaluateur, par paires, verdict par le test du signe ; (b) V complet sur deux groupes, médianes sans test ; (c) des comptes, sans verdict | (a) | (a) |
| C4 | Proposition | (a) dès une campagne conclue sans effet observé ; (b) seulement si deux instances concluent de même ; (c) aucune, des comptes seulement | (a) | (a) |

## 7. En cours de réalisation

J4a a buté sur le critère de contexte de 1.0.1 du générateur, « la somme lue par chaque arbre baisse d'au moins 10 % depuis le lot 7 » : les quatre invariants D9 et D7.INV-1 révisé, recopiés dans chaque skill de ticket, ramenaient la baisse à 8,4 % et 8,6 %. Décision du développeur : les skills de ticket ne recopient plus les invariants de la campagne et de l'export de l'orchestrateur (D9, D12) ; générateur 1.6.0 au lieu du correctif 1.5.1 ; baisse rendue à 10,7 % (ABCDE-3620) et 10,5 % (ABCDE-3512). J4b en profite : l'export étendu de l'orchestrateur ne pèsera pas sur les arbres.
