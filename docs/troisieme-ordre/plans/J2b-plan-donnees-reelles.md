# J2b — Les données réelles : plan

> **Statut** : ratifié le 2026-12-07 : N1, N3 et N4 (a) ; N2 (c), tout ce qui tourne. Jalon choisi par le développeur après J4d, parmi quatre (données réelles, second sujet qui ratifie, relevé complet périodique, bilan) : « Données réelles ».

## 1. Objet

Les quatre lignes de la viabilité sont prouvées (`EVOLUTION.md`, section 10.8), mais sur des données d'épreuve. Ce qui leur manque d'abord est commun : des données réelles.

- **Couplage 1** : avec une seule instance sur le poste, les récurrences attendent la deuxième.
- **Couplage 2** : des campagnes réelles et des signaux réels, à la place des campagnes et des décisions d'épreuve.
- **Couplage 3** : le binôme construit, ses livrables réels et des arbres réels, à la place des livrables et des arbres d'exemple.

Le jalon met en service, sur le poste, une deuxième instance réelle. Le dépôt fournit la procédure et ses contrôles ; le développeur l'exécute. Rien de brut n'entre dans le dépôt (R5).

## 2. Ce qui existe

| Élément | État |
|---|---|
| R5, canal de retour | observatoire local, sur le poste ; propositions par pull request ; aucune donnée brute dans un dépôt |
| Règles globales | « Local » : le magasin reste sur le poste ; « Minimisation » : rien d'une instance n'entre dans le dépôt, sauf les valeurs minimisées des propositions |
| Mise en service | `inscrire --projet <dossier>` vérifie les journaux d'un projet, une seule instance, puis l'inscrit ; `relever`, `etat`, `confronter`, `proposer` ; mode d'emploi, sections 3 à 5 |
| Ce qu'en voit le dépôt | rien, tant qu'aucune proposition n'est apportée : le magasin ne sort jamais du poste |
| Comptes lus avant ce plan | au commit `7de0606`, la tête de la branche principale, la consignation n° 120 étant ouverte : 90 pull requests, délai médian 26 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 185 points hors plan, médiane 9, lus sur 23 des 26 lignes ; 27 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 119 ; 7 commits refusés sur 123 contrôlés, dans 4 des 115 pull requests relevées ; fusion malgré un refus : n° 14 |

## 3. Proposition

### 3.1 La trace des données réelles (N1)

- Recommandé : **une ligne minimisée, citable**. `etat --ligne` l'écrit depuis le magasin du poste : le nombre d'instances et d'enveloppes, les instances de chaque système qui exporte, les candidats par sorte, les propositions par statut. Des nombres et des noms de spécification seulement : ni empreinte d'instance, ni date, ni chemin. Le développeur la cite au CHANGELOG, « - Instances lues (magasin du poste, le AAAA-MM-JJ) : … ». Le vérificateur en contrôle la forme ; il ne peut pas en recalculer les nombres, le magasin restant sur le poste.
- Autre voie : rien dans le dépôt. La mise en service reste sur le poste, et seules les propositions remontent, comme aujourd'hui.
- Ou un export versionné des comptes du magasin, par instance, comme celui de la CI : c'est plus que R5 ne permet aujourd'hui, et cela demanderait de le réviser.

### 3.2 Ce que vise la mise en service (N2)

- Recommandé : **un même système dans deux instances**, pour que les récurrences apparaissent : la deuxième instance porte au moins un système qui exporte déjà dans la première.
- Autre voie : deux systèmes dans une même instance, pour les invariants entre systèmes.
- Ou tout ce qui tourne déjà, sans viser. **Ratifiée** : la procédure inscrit chaque projet où un système exporte déjà, sans viser ; les récurrences viendront si deux projets portent un même système.

### 3.3 L'essai avant l'inscription (N3)

- Recommandé : **`inscrire --essai --projet <dossier>`**. Il fait les contrôles de l'inscription et dit ce que l'observatoire lirait : les journaux présents, les systèmes, le nombre d'enveloppes de chacun, l'instance déjà inscrite ou non. Il n'inscrit rien et n'écrit rien. Utile avant d'inscrire un projet de la mission.
- Autre voie : `inscrire` seul, tel quel.

### 3.4 La section 10.8 (N4)

- Recommandé : **inchangée par le jalon**. La consignation qui cite la première ligne « Instances lues » met à jour « ce qui manque » des lignes qu'elle couvre, par exemple « deux instances réelles citées ; récurrences : N ».
- Autre voie : la section 10.8 ne parle que de ce que le dépôt prouve ; les données réelles se citent au CHANGELOG, sans y toucher.

### 3.5 Versions et livraison

- `observatoire` 1.14.0 : `etat --ligne` (D3.INV-2) et `inscrire --essai` (D1.INV-4), si N1 et N3 les retiennent ; module `etat` ; critère P19.
- Mode d'emploi de l'observatoire : une section « Mettre en service des instances réelles », avec sa liste de contrôle : le choix du projet, le sel, les systèmes qui exportent, l'essai, l'inscription, le premier relevé, la relecture d'une proposition avant de l'apporter, sans donnée d'un projet.
- Vérificateur : la forme des lignes « Instances lues » du CHANGELOG, si N1 la retient.
- Une seule pull request, après la fusion de la consignation n° 120 ; README, CHANGELOG avec la ligne des comptes de la section 2, glossaire, transmission.
- Puis, sur le poste : le développeur met la deuxième instance en service et donne la ligne `etat --ligne`, des nombres seulement ; une pull request la cite, et, selon N4, met à jour la section 10.8.

## 4. Limites

- Le dépôt ne prouve pas les données réelles : il cite ce que le développeur a lu sur son poste. La ligne en dit les nombres, pas leur vérité.
- Le magasin du poste ne distingue pas un projet réel d'un projet d'essai : la ligne vaut ce que vaut l'inscription.
- Deux instances suffisent aux récurrences, pas à leur sens : des projets d'une même mission se ressemblent.
- Un seul sujet ratifie.

## 5. Décisions ratifiées

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| N1 | Trace dans le dépôt | (a) une ligne minimisée, `etat --ligne`, citée au CHANGELOG, sa forme vérifiée ; (b) rien, les propositions seules ; (c) un export versionné des comptes par instance, en révisant R5 | (a) | (a) |
| N2 | Ce que vise la mise en service | (a) un même système dans deux instances ; (b) deux systèmes dans une instance ; (c) tout ce qui tourne | (a) | (c) |
| N3 | Essai avant l'inscription | (a) `inscrire --essai`, sans rien écrire ; (b) `inscrire` seul | (a) | (a) |
| N4 | Section 10.8 | (a) mise à jour par la consignation qui cite la première ligne réelle ; (b) jamais, les données réelles citées au CHANGELOG seulement | (a) | (a) |

## 6. Réalisation

- **Pull request n° 121**, ouverte le 2026-12-07 à 22 h 04, un commit (`ed5504d`) sur la branche `spec/donnees-reelles`, rebasée sur `b04071d` après la fusion de la consignation n° 120 ; CI au vert, 14 contrôles ; fusionnée à 22 h 10 (`ffe7a96`), vérifiée par l'API ; consignation, pull request n° 122 (`6dbbfaa`), CI au vert, export complété des n° 120 et 121, fusionnée le 2026-12-08 à 11 h 48 (`9d1eced`).
- **observatoire 1.14.0** : D1.INV-4, `inscrire --essai` ; D3.INV-2, `etat --ligne [--date AAAA-MM-JJ]` et `controlerInstancesLues` ; modules `releve` et `etat` ; P19 ; 34 invariants.
- **Vérificateur** : contrôle les lignes « Instances lues » du CHANGELOG ; sans ligne, il le dit.
- **Mode d'emploi** : section 3.1, mettre en service des instances réelles, sa liste de contrôle en six pas ; deux lignes de dépannage.
- **Recettes** : observatoire 59 (2 nouvelles), outils 52 (1 nouvelle), orchestrateur 32, analyse-projet 6, générateur 396 (1 ignoré) ; vérificateur au vert, six lignes de comptes recalculées ; copie CRLF au vert. Sur ce clone, au magasin vide, `etat --ligne` écrit « aucune instance ».
- **Hors plan, ratifiés à la fusion** (six points, listés dans la pull request) : la rédaction exacte de la ligne et l'ordre de ses segments ; un système inconnu du dépôt non nommé, ses enveloppes parmi les écartées, un système connu à une version inconnue compté parmi ses instances ; l'option `--date` ; le contrôle de forme par récriture, avec ses contrôles de sens ; l'empreinte courte de l'instance, affichée par l'essai sur le poste seulement ; la ligne du vérificateur sans citation.

