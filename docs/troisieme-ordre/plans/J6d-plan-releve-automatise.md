# J6d — Le relevé automatisé, et la règle « Local » graduée : plan

> **Statut** : ratifié le 2026-12-06 : M1 (b), le degré 2 ; M2 à M4 (a). Jalon demandé par le développeur après J6c : « Automatiser le relevé et proposer des degrés de souplesse de la règle ».

## 1. Objet

J6c compte les refus de la CI dans un export versionné. Le relevé qui l'alimente se fait encore à la main : une boucle de `gh api`, environ 380 appels et deux à trois minutes, hors de tout outil, parce que la règle globale « Local » de l'observatoire interdit le réseau à chacun de ses outils.

Le jalon automatise ce relevé. Il remplace aussi la règle, aujourd'hui tout ou rien, par une échelle de degrés, chacun avec ses conditions et son coût ; le dépôt en adopte un.

## 2. Ce qui existe

| Élément | État |
|---|---|
| La règle « Local » | règle globale de l'observatoire depuis 1.0.0 (J2), section 8 : le magasin reste sur le poste (D1.INV-1) ; aucun outil ne se connecte au réseau. Énoncée sans raison écrite ; la recette de spécification refuse `fetch(` et toute adresse web dans les outils |
| Ce qui la tient | une requête sortante est un canal de sortie, et le magasin garde les enveloppes des projets, ceux des clients compris ; les comptes cités se recalculent au commit cité, ce qu'une forge lue en direct ne permet pas ; ni jeton ni forge imposés |
| J6c (n° 115, ouverte) | `ci importer`, hors ligne ; l'export `observatoire/ci/controles.json` ; `EV36` ; le relevé à la main, module `depot`, section 6.2 ; le vérificateur contrôle la forme, la couverture et les commits de l'export, pas sa fidélité à la forge |
| La forge | API REST ; `gh` installé et connecté sur le poste et sur les machines de la CI ; jeton de la CI réglable en lecture seule (`contents`, `pull-requests`, `checks`), limité à 1 000 appels par heure |
| Comptes lus avant ce plan | au commit `606d011`, la tête de la branche principale, la n° 115 n'étant pas fusionnée : 87 pull requests, délai médian 27 min, maximum 41,1 h ; 21 reprises, 30 commits de plus ; 165 points hors plan, médiane 8, lus sur 21 des 24 lignes ; 25 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune |

## 3. Proposition

### 3.1 La règle graduée (M1)

La règle « Local » devient une échelle, écrite en section 8 de l'observatoire, qui nomme le degré en vigueur. Changer de degré demande une version de l'observatoire, sur un plan ratifié, qui dit le degré nouveau et ses preuves.

| Degré | Ce qui touche au réseau | Conditions | Ce qu'il coûte |
|---|---|---|---|
| 0, strict | rien : le relevé se fait à la main, hors de tout outil | — | une boucle de commandes à chaque consignation |
| 1, relevé séparé | un seul outil, `outils/releve-ci.mjs`, sur le poste ou dans la CI | lecture seule ; l'API REST de la forge seule, par `gh api` ; il n'ouvre ni le magasin, ni les projets ; il ne lance `observatoire.mjs` que pour `ci importer`, dans un processus à part ; ce qu'il relève n'entre dans les comptes que par l'export versionné | la garantie se lit par fichier : un outil au réseau, contrôlé, les autres hors ligne |
| 2, exploration en direct | en plus, `depot --direct`, par l'outil de relevé : contrôles en cours, pull requests ouvertes | ses chiffres, marqués « en direct », ne sont ni cités, ni versionnés, ni comptés | l'outil de l'observatoire lance un processus réseau : la garantie devient par commande |
| au-delà, exclu | des comptes lus en direct, sans export ; les forges ou les registres des projets clients | — | la reproductibilité des comptes cités (D13.INV-4) ; la minimisation, et un canal de sortie depuis le poste |

Recommandation : le degré 1, le seul que l'automatisation demande. Le degré 2 n'ajoute aucune mesure, seulement une vue. **Ratifié : le degré 2** ; `depot --direct` entre dans le jalon (section 3.5).

### 3.2 Le relevé outillé (M2)

- `node specs/observatoire/outils/releve-ci.mjs [--complet] [--depot <propriétaire/nom>]` remplace la boucle : une commande, en Node, sous Linux, macOS et Windows, avec `gh` installé et connecté.
- Il liste les pull requests fermées, puis, pour chaque fusionnée à relever, ses commits et les contrôles de chacun. Il écrit le relevé brut dans un dossier temporaire, lance `ci importer` dans un processus à part, puis efface le dossier.
- Lecture seule : il n'appelle que `gh api`, avec une adresse relative, sans `-f`, `-F`, `-X`, `--method` ni `--input` ; la recette le vérifie dans son texte. Sur le poste, le jeton de `gh` peut écrire : la lecture seule y tient au code de l'outil ; dans la CI, au jeton lui-même.
- Le dépôt de la forge se lit dans l'export, ou se donne par `--depot`.
- Sa recette lui donne une forge d'épreuve, injectée, qui rend ses réponses en pages : aucune connexion pendant la recette.

### 3.3 Le périmètre (M3)

- Incrémental par défaut : seules les pull requests fusionnées que l'export ne couvre pas encore. `ci importer --ajout` les ajoute sans toucher aux autres entrées, et refuse un autre dépôt ou une pull request déjà présente. Une consignation coûte une dizaine d'appels, et ce coût ne croît plus avec l'historique.
- `--complet` refait tout et remplace l'export : pour rafraîchir après une relance.
- Recette : un relevé incrémental depuis un export partiel donne l'export complet, à l'octet près.

### 3.4 La fidélité dans la CI (M4)

- Un workflow, sur les pull requests qui changent l'export, avec le jeton de la CI en lecture seule : `releve-ci.mjs verifier --base <branche>` refait le relevé des seules pull requests que l'export ajoute ou change, et compare, entrée par entrée. Il ne commite rien.
- La limite de J6c, « pas sa fidélité à la forge », se réduit : chaque entrée nouvelle est confrontée à la forge quand elle est déposée.
- Une dizaine d'appels par consignation, loin de la limite du jeton.

### 3.5 Versions et livraison

- `observatoire` 1.12.0 : la règle « Local » graduée, au degré 2 ; D13.INV-7, le relevé outillé et l'état présent ; `releve-ci.mjs` et sa recette ; `ci importer --ajout` ; `depot --direct`, qui lance `releve-ci.mjs direct` dans un processus à part et montre son état marqué « en direct », refusé avec `--ligne` et `--jusqua` ; module `depot`, sections 6.2 et 6.4 ; critère P17 ; la recette de spécification n'ouvre le réseau qu'à `releve-ci.mjs`, et y contrôle la lecture seule et la séparation.
- Le workflow de fidélité, si M4 le retient.
- `EVOLUTION.md` inchangé : `EV36` parle déjà d'un relevé fait hors de l'outil, ce que `releve-ci.mjs` reste ; aucune règle `EVn` ne change.
- Une seule pull request, après la fusion de la n° 115 et de sa consignation ; README, CHANGELOG avec la ligne des comptes de la section 2, glossaire, mode d'emploi de l'observatoire (section 6.1, une commande), transmission.

## 4. Limites

- Sur le poste, la lecture seule tient au code de l'outil, que la recette contrôle, pas au jeton de `gh`.
- `gh` est un programme tiers : le degré 1 lui confie la connexion et le jeton.
- En incrémental, une entrée déposée n'est plus relue : une relance après coup ne se voit qu'avec `--complet`.
- La fidélité ne se contrôle que pour les entrées qu'une pull request ajoute ou change.
- Un seul sujet ratifie.

## 5. Décisions ratifiées

| ID | Objet | Options | Recommandation | Ratifié |
|---|---|---|---|---|
| M1 | Degré de la règle « Local » | (a) degré 1, relevé séparé, l'échelle écrite en section 8 ; (b) degré 2, avec l'exploration en direct | (a) | (b) |
| M2 | Relevé automatisé | (a) outil Node `releve-ci.mjs`, une commande, `gh api` en lecture seule, `ci importer` dans un processus à part ; (b) la boucle en script bash ; (c) un workflow de la CI seul, l'export en artefact que la consignation récupère | (a) | (a) |
| M3 | Périmètre | (a) incrémental, `--complet` sur demande ; (b) complet à chaque fois | (a) | (a) |
| M4 | Fidélité | (a) un workflow sur les pull requests qui changent l'export, jeton en lecture seule, entrées ajoutées ou changées ; (b) aucun contrôle dans la CI | (a) | (a) |

## 6. Réalisation

- **PR n° 117**, ouverte le 2026-12-07, un commit (`d855b59`), sur `1d49990`, la fusion de la consignation n° 116 ; préparée en local la veille, puis rebasée ; CI au vert, 14 contrôles (vérificateur, recettes de l'observatoire et de l'installateur, sous Linux et sous Windows) ; fusionnée à 9 h 09 (`4551ec2`).
- **Consignation**, PR n° 118 : la première qui relève par l'outil, `releve-ci.mjs relever`, 5 appels, les n° 116 et 117 ajoutées à l'export ; le workflow de fidélité, à sa première exécution, les trouve conformes à la forge, avec le jeton de la CI en lecture seule.
- **Essais sur la forge réelle**, en lecture seule : `relever`, export à jour, 1 appel ; `relever --complet`, 264 appels en 1 min 56 s, export identique à l'octet à celui de J6c (la boucle en faisait environ 380) ; `verifier` nomme une entrée retouchée (n° 113, 42 contrôles à l'export, 41 à la forge) ; `direct` voit la n° 115, 14 contrôles, aucun en cours, aucun refus.
- **Recettes** : observatoire 55 (7 nouvelles, dont 4 de l'outil du relevé), outils 51, orchestrateur 32, analyse-projet 6, générateur 396 (1 ignoré) ; vérificateur au vert, quatre lignes de comptes recalculées ; copie CRLF au vert.
- **Hors plan, à ratifier** (dix points, listés dans la pull request) : la sous-commande `relever` ; le relevé minimisé par `--jq` ; la séparation, contrôlée par la recette de spécification ; les adresses du client ; `relever` et `ci importer --ajout` devant un export illisible, absent ou hors format ; les détails de `verifier` ; ceux de `direct` ; la forge injoignable sous `depot --direct` ; l'accord « dont 1 contrôlé » ; le workflow de fidélité, Node 24, sous Linux seul.

