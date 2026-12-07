---
name: campagnes
description: Confrontation des campagnes de mesure de l'orchestrateur (D14) : campagnes closes, sorties de leur instance d'un bloc, avec la version de la méthode évaluée, les tickets évalués, le verdict et les paires évaluées de Q et de R ; un verdict non observé ou contraire fait un candidat « valeur », un par indicateur, à l'orchestrateur, dès une instance ; refusée, une proposition « valeur » ne revient qu'avec une campagne nouvelle. À lire pour lire les campagnes que rend confronter, et les propositions qui en partent.
dimensions: [D14]
status: active
---

# Module `campagnes` (D14)

Le deuxième couplage du troisième ordre relie la description à la pratique (`EVOLUTION.md`, section 10.3). La méthode C7E annonce une valeur, la qualité et la maîtrise des risques ; sa campagne de mesure la confronte à la pratique, sur des paires de tickets comparables, l'un traité avec la méthode, l'autre sans, évalués par un évaluateur indépendant (`orchestrateur-c7e`, D9). Depuis la version 1.8.0, une campagne close sort de son instance, d'un bloc, par l'export de l'orchestrateur (`orchestrateur-c7e`, D12 ; socle d'observation, section 6.9) : l'observatoire la confronte, et un verdict sans effet observé remonte en proposition à l'orchestrateur, dont la campagne suivante dira l'effet.

## 1. Enveloppes d'une campagne

- Une **évaluation** est une observation `OC2` de son évaluateur, au sujet `evaluateur` et au niveau `humain` pour une personne, au sujet `observateur-externe` et au niveau `N3` pour un modèle ; sa nature est la condition du ticket, `avec` ou `sans` la méthode ; sa mesure, `milliemes`, l'indicateur de 0 à 1000 ; une par indicateur défini.
- Un **verdict** est une observation `OC2`, `N2`, de l'orchestrateur, de nature `observe`, `non-observe`, `contraire` ou `indecidable` ; sa mesure, `paires-evaluees`, les paires où l'indicateur est défini des deux côtés ; sa cible, `specification` ; un par indicateur.
- Le motif dit l'indicateur, `valeur-q` pour Q, `valeur-r` pour R. Toutes portent l'orchestrateur à la version de la méthode évaluée, et l'ancre de leur campagne, de nature `campagne`, par l'empreinte salée de son nom. Sans profondeur ni invariant, elles ne font ni retour, ni récurrence (module `confrontation`), ni écart (module `systemes`).

## 2. Rubrique `campagnes`

Pour chaque instance et chaque campagne, `confronter` rend, dans sa rubrique `campagnes` :

| Champ | Ce qu'il dit |
|---|---|
| `instance`, `campagne` | les références tronquées de l'instance et de la campagne, huit caractères chacune |
| `methode` | la version de la méthode évaluée |
| `evaluations` | les tickets évalués |
| `Q`, `R` | le verdict de l'indicateur et ses paires évaluées, ou `null` faute de verdict |

La ligne de commande écrit chaque verdict en toutes lettres : effet observé, non observé, contraire, ou indécidable.

## 3. Candidat et proposition « valeur »

- Un verdict non observé ou contraire fait un candidat de la sorte `valeur`, système `orchestrateur-c7e`, motif celui de l'indicateur, versions celles des méthodes évaluées, dès une instance : un par indicateur, Q et R se corrigeant séparément (D14.INV-1). Un verdict observé n'en fait pas, ni un verdict indécidable, qui ne dit rien.
- La proposition s'écrit `AAAA-MM-JJ-orchestrateur-c7e-valeur-q.md`, sans profondeur ni invariant (module `propositions`). Son corps cite ses verdicts, par leur référence tronquée, leur nature, leurs paires évaluées et la version de la méthode, et rappelle que la valeur annoncée reste une hypothèse (`orchestrateur-c7e:D7.INV-1`) : ce qui change est la part de la méthode que la campagne n'a pas vue agir, ou rien, si la ratification refuse la proposition.
- Refusée, une proposition « valeur » ne revient qu'avec une campagne nouvelle, son verdict absent des références de la refusée : une instance suffisant à proposer, c'est une campagne de plus qui apporte une preuve nouvelle.
- L'effet d'une proposition « valeur » ratifiée se lit dans le premier verdict décisif d'une campagne close sur une version qui la porte (module `suivi`, D5.INV-2).

## 4. Limites

- La campagne se joue sur le poste, sur de vrais tickets ; le dépôt prouve cette boucle sur des campagnes d'épreuve.
- Une proposition « valeur » part d'une seule instance, donc d'un seul jeu de tickets.
- Le modèle d'un évaluateur se déclare sans se prouver, et ne sort pas de son instance.
- Les signaux du binôme proposent à part, par leurs seuils, à Agent2Dev (module `signaux`) : une campagne ne les lit pas.

## 5. Recette

| Invariant | Tests |
|---|---|
| D14.INV-1 | `tests/observatoire.test.mjs` : « D14 : une campagne close, exportée par l'orchestrateur, se confronte : version évaluée, tickets évalués, verdicts ; un verdict sans effet observé fait un candidat valeur par indicateur » ; « D14 : une proposition valeur suit le format, à l'orchestrateur ; refusée, elle ne revient qu'avec une campagne nouvelle » |
