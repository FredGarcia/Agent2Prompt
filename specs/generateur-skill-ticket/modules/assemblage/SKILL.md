---
name: assemblage
description: Assemblage et transmission des skills de ticket (fabrique abstraite et fabrique de la pile, Monteur, contenu d'un skill de ticket, boîte à outils de la racine, contrôle de l'héritage H1 à H6, transmission par bundle.mjs, provenance, commandes de generer.mjs). À lire avant de générer un arbre.
dimensions: [D2]
status: active
---

# Module `assemblage` (D2)

Pour chaque nœud de l'arbre vérifié, le Monteur assemble un skill avec les pièces que lui donne la fabrique de la pile, contrôle son héritage, puis l'écrit et en tire la transmission par `tools/bundle.mjs`, dont il vérifie l'aller-retour. Le générateur ne choisit rien : la composition et les options viennent du ticket, qualifié avant ; l'assemblage est du code sur des fichiers, déterministe, sans token consommé (D2.INV-1).

## 1. Fabrique et Monteur

| Composant | Rôle | Patron |
|---|---|---|
| `FabriqueSkillTicket` | la famille de fichiers d'un nœud : consigne, modules, recette, sous-tickets, agents, commande ; même squelette de consigne pour tous les nœuds, crochets selon la nature du nœud et selon la pile | Fabrique abstraite, Patron de méthode |
| `FabriqueJavaAngularPostgreSQL` | les crochets de la pile : référentiels Java et Angular, agents de couche, commandes de test ; seule fabrique concrète en 1.0.0 (point d'extension E1) | Fabrique concrète |
| `Monteur` | l'assemblage nœud par nœud : blocs du référentiel copiés, puis paramétrés ; contrôle de l'héritage ; écriture et transmission | Monteur, Prototype |

La fabrique abstraite seule ne produit rien : ses crochets restent à définir par une fabrique concrète.

## 2. Contenu d'un skill de ticket

Le skill du nœud `ABCDE-3620-1.2` s'appelle `ticket-abcde-3620-1-2`, la référence en minuscules et tirets, en version 1.0.0.

| Fichier | Contenu | Nœuds |
|---|---|---|
| `manifest.json` | identité ; place dans l'arbre (racine, parent, enfants, dépendances, dossier) ; provenance de chaque héritage (`ticket.herites`) ; générateur, fabrique et orchestrateur (`ticket.genere_par`) | tous |
| `SKILL.md` | la consigne, en patron de méthode : place dans l'arbre, objectif et critères, méso-contrats et options, démarrage, analyse ou coordination, ratification, transformation par slot ou clôture, remise, champ d'observation, invariants, fichiers | tous |
| `ticket.toml` | le ticket du nœud, recopié tel quel | tous |
| `modules/meso-contrats/` | méso-contrats de la composition et transverses, copiés du référentiel | tous |
| `modules/option-<couche>-<option>/` | option copiée du référentiel, puis paramétrée : instances du ticket, slots et étiquettes, preuves retenues et preuves sans objet selon les valeurs choisies | feuilles |
| `modules/recette/` | critères à prouver ; preuves des options, exigences des transverses, commandes de la pile pour une feuille ; preuve par agrégation pour un nœud composé | tous |
| `modules/sous-tickets/` | sous-arbre, ordre de résolution, préalables extérieurs, règles de coordination et de clôture | nœuds composés |
| `modules/methode/` | sections de l'orchestrateur, mot pour mot, selon la nature du nœud | tous |
| `modules/invariants/` | ce dont le skill hérite, les correspondances entre la fiche de l'orchestrateur et le skill, et les invariants de l'orchestrateur qui s'appliquent à la résolution d'un ticket, mot pour mot, sans ceux de sa campagne de mesure et de l'export de ses registres, ses dimensions D9 et D12, ni ceux de son acceptable, D13, que l'arbre remplace par sa garde (D10) | tous |
| `socle/SKILL.md` | socle back-front à la version qu'épingle l'orchestrateur | tous |
| `socle/couche-<couche>.md` | depuis 1.7.0, extrait du socle pour chaque couche touchée, ce qu'en applique son agent : la vue d'ensemble, puis SC3 pour la persistance, SC1 à SC7 pour le back et le front, mot pour mot ; ni le registre des dimensions, ni l'évolution, ni le journal du socle | feuilles |
| `references/java.md`, `references/angular.md` | référentiels de la pile des couches touchées | feuilles |
| `references/<pile>/cibles-invariants.md` | depuis 1.7.0, extrait de chaque référentiel, ses « Versions cibles » et ses « Invariants », mot pour mot : ce dont la feuille hérite, pour l'agent de la couche et son relecteur | feuilles |
| `projet/meso-contrats.md` | invariants du projet dans l'état où le skill a été produit ; au démarrage, comparés par empreinte à la copie du projet, qui fait foi et seule se lit ; depuis 1.7.0, chaque contexte n'en lit que ce qu'il applique, par la commande `sections` du script des invariants | tous |
| `agents/<skill>-<couche>.md` | un agent par couche touchée, au format des sous-agents de Gemini CLI 0.67.0 ; il porte sa part de la consigne, objectif, critères et composition, sans relire celle du nœud ; depuis 1.7.0, il lit les extraits de sa couche, et ses scénarios par la commande `scenarios` du script des documents | feuilles |
| `commandes/ticket/<nœud>.toml` | la commande Gemini CLI qui lance le skill dans une session | tous |
| boîte à outils de l'arbre | documents de la clé, kits, champ, vue et vue d'un nœud, scripts de contrôle, références et leurs extraits, sous-agents de rôle, observateurs, l'en-tête de celui d'ordre 3 nommant son modèle si la génération en nomme deux ; depuis 1.8.0, l'acceptable de l'arbre et sa garde, modules `acceptable` et `garde`, la garde, `outils/acceptable.mjs`, le noyau commun de l'orchestrateur, `outils/noyau.mjs`, et le socle de l'acceptable, `socle-acceptable/SKILL.md` ; depuis 1.9.0, la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs` (modules `documents-kits`, `champ`, `vue`, `acceptable`, `exterieur`, `depot-tickets`) | racine |

Chaque skill cite, au début de sa consigne comme dans son manifeste, le générateur et sa version, sa fabrique, le référentiel et l'orchestrateur dont il est issu (D2.INV-4).

Depuis 1.7.0, chaque contexte charge ce qu'il applique ou ce qu'il juge, et rien d'autre (D7.INV-3) : les consignes citent l'extrait ou la commande de lecture, jamais le fichier entier quand une partie suffit. La copie entière reste dans le skill, sous le contrôle de l'héritage, pour qui en a besoin ; elle n'est plus chargée par défaut. Les extraits se tirent à la génération des sources, aux versions épinglées ; les documents vivants du projet, qui changent après elle, s'extraient à la demande depuis la copie du projet, qui fait foi.

## 3. Contrôle de l'héritage

| Règle | Contenu |
|---|---|
| H1 | la provenance déclarée est complète : méthode, invariants de l'orchestrateur, socle, invariants du projet ; pour une feuille, le référentiel de la pile de chaque couche touchée et, depuis 1.7.0, l'extrait du socle de chaque couche et celui de chaque référentiel ; pour la racine, toute la boîte à outils de l'arbre à la version du générateur qui l'a produit |
| H2 | chaque invariant de l'orchestrateur, à la version déclarée, figure mot pour mot dans `modules/invariants`, et leur nombre est celui déclaré ; depuis 1.6.0, sauf ceux des dimensions D9 et D12 de l'orchestrateur, sa campagne de mesure et l'export de ses registres, hors de la résolution d'un ticket, et, depuis 1.7.2, ceux de son acceptable, D13, que l'arbre remplace depuis 1.8.0 par sa garde (D10), et, depuis 1.8.2, ceux de son dépôt de tickets, D14, que l'arbre remplace depuis 1.9.0 par le dépôt de tickets du générateur (D12) |
| H3 | chaque section de méthode déclarée figure mot pour mot dans `modules/methode`, et chaque section d'un extrait, de la boîte à outils ou d'une feuille, dans son fichier |
| H4 | chaque copie a l'empreinte que déclare le manifeste, et elle est identique à sa source à la version épinglée, courante ou archivée ; un module de skill à la version de son skill ; un script tiré d'un bloc de code, à ce bloc ; un script du générateur, à sa version du dépôt ; depuis 1.8.0, le noyau commun, au module de l'orchestrateur du dépôt |
| H5 | chaque invariant cité par la consigne, les modules et les agents est défini par l'orchestrateur ou par le socle ; celui d'un autre skill se cite avec son nom, `agent-tdd-jira:D10.INV-1` |
| H6 | le ticket transmis est celui que nomme le manifeste |

Le Monteur applique ces règles avant d'écrire : un skill qui omet ou altère un invariant n'est pas écrit, ni aucun autre de l'arbre (D2.INV-2). `generer.mjs verifier` les applique à des transmissions, table d'intégrité comprise, contre les sources du dépôt. Un skill racine produit par le prototype reste vérifiable avec la boîte à outils de son lot ; un skill produit par le générateur exige la boîte de sa version, et une feuille produite avant 1.7.0 reste vérifiable sans ses extraits.

## 4. Transmission et reproductibilité

Chaque skill s'écrit dans `<sortie>/<skill>/` et sa transmission dans `<sortie>/transmissions/<skill>-1.0.0.md`, au format de `tools/bundle.mjs` : en-tête, fichiers délimités, table d'intégrité. La transmission se relit en redonnant exactement les fichiers du skill ; la même entrée redonne les mêmes fichiers, octet pour octet : rien n'est tiré au hasard ni daté, et des tickets en fins de ligne CRLF donnent les mêmes transmissions (D2.INV-3). `generer` ne remplace qu'un dossier qui contient déjà un skill de ticket généré (D2.INV-4).

Les transmissions attendues des deux arbres d'exemple sont versionnées dans `exemples/ABCDE-3620-skills/transmissions/` et `exemples/ABCDE-3512-skills/transmissions/`. Elles changent dès que change une source dont héritent les skills, ou la version du générateur : la recette le signale, et elles se régénèrent par `generer`.

## 5. Commandes

```bash
node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs generer <arbre> --sortie <dossier> [--referentiel <chemin>] [--invariants-projet <chemin>] [--profondeur-max <n>] [--fabrique <nom>]
node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs verifier <transmission.md | dossier>... [--invariants-projet <chemin>]
```

`generer` vérifie l'arbre (module `arbre`), construit les skills, contrôle leur héritage, puis les écrit ; rien n'est écrit au moindre écart.

## 6. Recette

| Invariant | Preuves |
|---|---|
| D2.INV-1 | `tests/generer.test.mjs` : « options copiées puis paramétrées : instances relues à l'identique, preuves selon les valeurs retenues » ; « un arbre non conforme ne donne aucun skill » ; « famille de fichiers : agents de couche pour les feuilles, sous-agents de rôle et observateurs sur la racine, coordination pour les nœuds composés, une commande par nœud » ; « fabrique abstraite : les crochets de la pile restent à définir par une fabrique concrète » ; « patron de méthode : même squelette de consigne pour tous les nœuds » ; « 1.0.1 : chaque agent de couche porte sa part de la consigne, objectif, critères et composition, sans relire celle de son nœud » |
| D2.INV-2 | `tests/generer.test.mjs` : « P3 : chaque transmission attendue passe le contrôle d'intégrité et d'héritage » ; « P3 : tous les invariants de l'orchestrateur, mot pour mot, dans chaque skill » ; « 1.6.0 : un skill de ticket ne recopie pas les invariants de la campagne de mesure ni de l'export de l'orchestrateur ; un skill produit avant 1.6.0, qui les recopie tous, reste vérifiable » ; « P3 : sections de la méthode, socle, référentiels de la pile et invariants du projet » ; « P1 : une fabrique qui omet un invariant ne produit rien » ; « P1 : une fabrique qui affaiblit un invariant ne produit rien » ; « P1, P3 : transmission rejetée » ; « 1.0.1 : chaque nœud compare le fichier d'invariants du projet par empreinte, avec le script du skill racine, et ne lit que la copie du projet » ; « 1.7.0 : une feuille et un skill racine produits en 1.6.0 restent vérifiables sans leurs extraits ; en 1.7.0, ils sont requis, mot pour mot » ; « 1.8.0 : un skill de ticket ne recopie toujours pas les invariants de l'acceptable de l'orchestrateur, sa dimension D13 : l'arbre applique D10 par sa garde, et son module des invariants le dit » |
| D2.INV-3 | `tests/generer.test.mjs` : « P2 : chaque transmission est celle attendue, octet pour octet » ; « P2 : chaque transmission se relit en redonnant exactement les fichiers du skill écrit » ; « P2 : la même entrée redonne les mêmes fichiers, sans rien tirer au hasard ni dater » ; « P2 : des tickets en fins de ligne CRLF donnent les mêmes transmissions » ; « transmission altérée sans recalculer sa table : empreinte fausse » |
| D2.INV-4 | `tests/generer.test.mjs` : « 1.0.0 : chaque skill cite generateur-skill-ticket et la version de son manifeste » ; « le Monteur n'écrase pas un dossier qui n'est pas un skill de ticket généré » ; « un manifeste sans provenance n'est pas un skill de ticket » |
