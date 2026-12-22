# J4d — Les propositions du binôme : plan

> **Statut** : ratifié le 2026-12-07 : S1, S2 et S4 (a) ; S3 (b), dès une instance. Jalon choisi par le développeur après J6d, parmi quatre (propositions du binôme, données réelles, relevé complet périodique, bilan) : « Propositions du binôme ».

## 1. Objet

Le deuxième couplage relie la description à la pratique. Depuis l'observatoire 1.4.0, deux signaux du binôme sortent de leur instance et se comptent (D10) :

- les critères et scénarios amendés ou refusés au point V2 d'Agent2Dev, que le catalogue lie à `agent-tdd-jira` ;
- le délai de décision et les décisions en attente aux points de validation, liés à `agents-paralleles-gitlab` (`EVOLUTION.md`, section 10.6).

Ils restent des comptes, sans proposition : c'est l'un des manques de la ligne du couplage 2 (section 10.8), et le point d'extension E4 de l'observatoire le réserve. Le jalon fait d'un signal au-delà de son seuil un candidat, que l'observatoire propose, et dont le suivi lit l'effet.

## 2. Ce qui existe

| Élément | État |
|---|---|
| D10, module `signaux` | par système et par point : présentations, décisions retenues, amendées et refusées, en attente, délais médian et maximal, instances ; aucun candidat (D10.INV-1) |
| Propositions, D4 | sortes `retour`, `recurrence`, `invariant`, `faux-refus`, `valeur` ; une ouverte ou ratifiée ne se répète pas, une refusée revient avec une instance nouvelle ; ratifier demande l'examen d'un observateur indépendant (D11) |
| Précédents | D8.INV-2 : des faux refus dans deux instances font un candidat « règle trop large » ; D14.INV-1 : un verdict sans effet fait un candidat « valeur », dès une instance |
| Suivi, D5 | D5.INV-1 : la part du motif avant et après la version qui porte la proposition, vingt enveloppes de part et d'autre ; D5.INV-2 : le premier verdict décisif d'une campagne |
| Comptes lus avant ce plan | au commit `4551ec2`, la tête de la branche principale, la consignation n° 118 étant ouverte : 89 pull requests, délai médian 27 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 175 points hors plan, médiane 9, lus sur 22 des 25 lignes ; 26 consignations, délai médian 2,1 h, maximum 76,0 h ; en attente : n° 117 ; 7 commits refusés sur 121 contrôlés, dans 4 des 113 pull requests relevées ; fusion malgré un refus : n° 14 |

La ligne des comptes porte pour la première fois le segment des refus de la CI : l'export existe au commit lu.

## 3. Proposition

### 3.1 Les signaux qui proposent (S1)

- **Le point V2** : la part des décisions amendées ou refusées parmi les décisions de V2 ; motif `signal-point-v2`.
- **Le délai** : le délai médian des décisions, tous points confondus ; motif `signal-delai-decision`. Les présentations en attente se citent dans le corps, sans seuil : une présentation récente est en attente sans être en retard.
- Une sorte nouvelle, `signal`, au format `observatoire.proposition/1`, sans profondeur ni invariant, comme une proposition par valeur ; le fichier `AAAA-MM-JJ-<système>-signal-<motif>.md`.

### 3.2 Le destinataire et l'effet (S2)

- Recommandé : **`agent2dev`**, qui présente aux points. Le corps nomme la clause du catalogue que le changement peut toucher, `agent-tdd-jira` ou `agents-paralleles-gitlab` ; ce changement n'atteint la pratique que par une version d'Agent2Dev, qui l'épingle. L'effet se lit donc dans les enveloppes d'Agent2Dev, avant et après la version qui porte la proposition : le signal recalculé de chaque côté, observé s'il repasse sous son seuil, non observé sinon, indécidable sous vingt décisions de part et d'autre (D5.INV-3).
- Autre voie : la spécification que nomme le catalogue, l'effet lu à partir de la première version d'Agent2Dev qui épingle la version ratifiée, retrouvée dans l'historique du clone.
- Ou la spécification du catalogue, sans suivi d'effet : le statut seul.

### 3.3 Seuils et preuve (S3)

- Recommandé : **au moins vingt décisions dans chacune d'au moins deux instances distinctes, chacune au-delà du seuil**. Le seuil de V2 : la moitié au moins des décisions amendées ou refusées. Le seuil du délai : une médiane d'au moins 24 heures. Deux instances, comme D8.INV-2 : le signal d'une seule instance dit la pratique d'un seul poste, et ne fait que se compter.
- Autre voie : les mêmes seuils, dès une instance, comme D14.INV-1. **Ratifiée** : un candidat naît d'une seule instance, au moins vingt décisions au-delà du seuil ; refusé, il ne revient qu'avec une instance nouvelle (S4).
- Ou des seuils déclarés par le catalogue, pour chaque signal : une colonne de plus en section 10.6, et la spécification visée qui dit l'effet qu'elle attend.

### 3.4 Une proposition refusée (S4)

- Recommandé : elle ne revient qu'avec une instance nouvelle, absente de ses références, comme toute proposition (D4.INV-2).
- Autre voie : elle revient avec vingt décisions nouvelles au-delà du seuil, de quelque instance que ce soit.

### 3.5 Versions et livraison

- `observatoire` 1.13.0 : D10.INV-2, les candidats par signal ; D5.INV-3, leur effet ; la sorte `signal` au format des propositions ; modules `signaux`, `propositions` et `suivi` ; point d'extension E4 ; critère P18 ; recette sur des instances d'épreuve du binôme.
- `EVOLUTION.md`, section 10.8 : la ligne du couplage 2 perd « les signaux du binôme comptés, sans proposition », et gagne ses preuves ; aucune règle `EVn` ne change, la version reste 1.1.0.
- Une seule pull request, après la fusion de la consignation n° 118 ; README, CHANGELOG avec la ligne des comptes de la section 2, glossaire, mode d'emploi de l'observatoire, transmission.

## 4. Limites

- Un seuil est une convention ratifiée, pas une valeur prouvée : un signal au-delà ne dit pas que la méthode est en faute, seulement qu'il faut en parler.
- Un signal ne classe jamais des personnes : les comptes vont par système, point et instance. Mais une instance, sur un poste, reflète la pratique d'un développeur.
- Dès une instance (S3, ratifié), le signal d'un seul poste suffit à proposer : la proposition dit la pratique d'un développeur, que le corps rappelle, sans le nommer.
- Le délai se lit avec les demandes menées de front, que l'export ne porte pas : le corps de la proposition le rappelle.
- Un seul sujet ratifie.

## 5. Décisions ratifiées

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| S1 | Signaux qui proposent | (a) les deux, V2 et le délai ; (b) le seul V2 | (a) | (a) |
| S2 | Destinataire et effet | (a) `agent2dev`, l'effet dans ses enveloppes avant et après la version qui porte la proposition ; (b) la spécification du catalogue, l'effet à partir de la première version d'Agent2Dev qui l'épingle ; (c) la spécification du catalogue, sans suivi d'effet | (a) | (a) |
| S3 | Seuils et preuve | (a) vingt décisions dans chacune de deux instances, au-delà du seuil, V2 la moitié, délai 24 h de médiane ; (b) les mêmes, dès une instance ; (c) des seuils déclarés par le catalogue | (a) | (b) |
| S4 | Retour d'une refusée | (a) avec une instance nouvelle ; (b) avec vingt décisions nouvelles au-delà du seuil | (a) | (a) |

## 6. Réalisation

- **PR n° 119**, ouverte le 2026-12-07, un commit (`9060b6d`), sur `83822ca`, la fusion de la consignation n° 118 ; préparée en local, puis rebasée ; CI au vert, 14 contrôles ; fusionnée à 21 h 09 (`7de0606`).
- **Consignation**, PR n° 120 : les six points ; l'export complété par l'outil, les n° 118 et 119, conformes à la forge selon le workflow de fidélité.
- **observatoire 1.13.0** : D10.INV-2 et D5.INV-3 ; la sorte `signal` au format des propositions ; modules `signaux` (section 4, candidats et propositions), `propositions`, `suivi` et `campagnes` ; E4 ; P18 ; 32 invariants.
- **EVOLUTION.md**, section 10.8 : la ligne du couplage 2 gagne ses deux preuves ; le vérificateur en compte 37, testées.
- **Recettes** : observatoire 57 (2 nouvelles), outils 51, orchestrateur 32, analyse-projet 6, générateur 396 (1 ignoré) ; vérificateur au vert, cinq lignes de comptes recalculées ; copie CRLF au vert.
- **Hors plan, à ratifier** (six points, listés dans la pull request) : le seuil de V2 compté exactement, deux fois les amendées ou refusées contre les décisions ; le délai sur les seules décisions qui en portent un ; les mesures par instance dans le candidat et le corps ; les refus du format pour la sorte `signal` ; les messages de `confronter` et de `suivre` ; le manque nouveau de la ligne du couplage 2, des signaux réels à la place des décisions d'épreuve.

