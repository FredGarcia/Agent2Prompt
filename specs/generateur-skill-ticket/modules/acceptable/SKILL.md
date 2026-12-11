---
name: acceptable
description: Acceptable partagé d'un arbre de skills de ticket, dimension D10 (garde de l'arbre, outils/acceptable.mjs livré dans le skill racine avec le noyau commun de l'orchestrateur ; épinglage du noyau du socle de l'acceptable vérifié au lancement de chaque nœud ; actions confrontées avant leur exécution, lieux de l'arbre compris ; refus, réponses du développeur et étapes des kits au champ ; kits dev et démo au contrat socle-acceptable.kit/1 ; démo jouée par scenario-playwright, comparaison skill-ticket.demo/1 relevée au champ ; point d'extension E5). À lire pour suivre la garde, les kits et la démo d'un arbre installé.
dimensions: [D10]
status: active
---

# Module `acceptable` (D10)

Un arbre de skills de ticket applique l'acceptable du projet : le bloc `orchestrateur.acceptable/1` de la section 8 de son fichier d'invariants, `docs/c7e/meso-contrats.md`, celui de l'orchestrateur, qui épingle le noyau commun du socle de l'acceptable par sa version et l'empreinte de son bloc `noyau`, et y ajoute les entrées du projet. Le générateur n'a pas de bloc à lui. Le noyau est celui du socle `socle-acceptable` 1.2.0, inclus en entier dans le skill racine, `socle-acceptable/SKILL.md`, que seule la garde lit ; aucun contexte ne le charge. Un projet dont le fichier d'invariants n'a pas ce bloc ne reçoit pas d'arbre : « le projet n'épingle pas le noyau : <écart> ; recopier la section 8 du modèle de l'orchestrateur 3.11 » (D10.INV-1).

Les skills de ticket ne recopient pas les invariants de l'acceptable de l'orchestrateur, sa dimension D13 : l'arbre applique D10, au champ, et non au registre des écarts de l'orchestrateur. Depuis 1.9.0, la garde vérifie aussi le dépôt de tickets, avec la garde de l'orchestrateur, `outils/depots.mjs`, et porte les entrées de la méthode du dépôt de tickets du générateur, sa dimension D12 (module `depot-tickets`).

## 1. La garde de l'arbre

`outils/acceptable.mjs` du générateur, livré tel quel dans la boîte à outils du skill racine. La lecture du socle et du bloc, la vérification de l'épinglage, la lecture des commandes, la confrontation, la forme et le contrôle d'un manifeste `socle-acceptable.kit/1` et l'ordre des étapes d'un kit sont ceux du noyau commun de l'orchestrateur 3.11.1, `outils/noyau.mjs`, que le skill racine porte en copie identique (D4.INV-3) : la garde importe sa copie voisine ; dans le dépôt, le module de l'orchestrateur, à sa place. Depuis 1.9.0, la vérification du dépôt de tickets, ses dépôts de l'application et les lieux qu'ils ouvrent sont ceux de la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs`, recopiée de même. Elle dépose au champ par `champ.mjs`, seul à l'écrire (D5.INV-1).

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier docs/demandes/<clé>` | chaque nœud, à son lancement | depuis 1.9.0, d'abord le dépôt de tickets, « acceptable non conforme : dépôt de tickets : <écart> » ; le noyau inclus, à la version et à l'empreinte que le bloc épingle ; le bloc fermé et bien formé. « acceptable de l'arbre <clé> conforme : socle-acceptable 1.2.0, noyau e815cadf2308…, <n> entrée(s) du projet, <m> lieu(x) de l'arbre » ; un écart arrête le nœud : « acceptable non conforme : <écart> » |
| `confronter docs/demandes/<clé> --noeud <réf> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon "<texte>"]…` | un nœud, ou un agent pour le nœud qu'il sert, avant l'action | « acceptable : <sorte> <valeur> », ou par action refusée « REFUS  <sorte> <valeur> : refus <garde> : <objet> — <règles> ; enregistrement n° <n> déposé au champ » |
| `repondre docs/demandes/<clé> --vise <n> (--deroger \| --faux-refus) --nom <nom> --motif "<motif>"` | le développeur, jamais l'IA | le retour qui vise le refus (section 3) ; « NON_DEROGEABLE » pour une dérogation à une règle du noyau ou de la méthode |
| `kit docs/demandes/<clé> (--dev [--depot <nom>] \| --demo) [--base <révision>]` | la racine, à la clôture | le kit, confronté, son patch, son manifeste et sa remise au champ (section 4) ; depuis 1.9.0, un kit dev par dépôt de l'application que touche le ticket, `--depot` requis s'il y en a plusieurs |
| `valider docs/demandes/<clé> --kit <manifeste> --nom <nom>` | le développeur, jamais l'IA | la validation, à l'empreinte du patch |
| `declarer docs/demandes/<clé> --kit <manifeste> (--applique \| --echec \| --retour-arriere) --nom <nom>` | le développeur, jamais l'IA | ce que la fabrication a fait du kit ; « KIT_MODIFIE » pour un patch qui n'est plus celui du manifeste |

Codes de sortie : 0 ; 1 pour un refus, un acceptable non conforme, une réponse refusée, un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect. Options communes : `--rattachement`, par défaut celui du skill racine, et `--registre`, comme `champ.mjs`.

**Lieux.** Ceux du bloc, et ceux de l'arbre, que la garde ajoute d'elle-même : comme sources du système, les skills installés de l'arbre, `.gemini/skills/ticket-<réf>/` pour chaque nœud ; comme fiches, les agents de ses sous-agents, `.gemini/agents/<agent>.md`, que nomment les manifestes des skills installés. Une écriture dans l'un d'eux est refusée comme dans un lieu du noyau. Depuis 1.9.0, le lieu `application-hors-livrable` aussi : dans chaque dépôt de l'application, ce qui n'est pas le livrable, et les deux entrées de la méthode du dépôt de tickets, qui citent `generateur-skill-ticket:D12`, en tête des listes du bloc ; une écriture se donne depuis la racine du projet, ou absolue, `../back/src/…` pour le livrable du back (module `depot-tickets`, section 3).

**Moments, dans les consignes.**

1. Une feuille, avant de se présenter à la ratification : les commandes que son skill lui fait lancer, celles de la recette comprises, et les fichiers de ses commits planifiés, en un appel.
2. Un agent de couche ou le rédacteur, avant toute commande ou écriture que cet appel n'a pas couverte.
3. Avant d'écrire une entrée du relevé d'apprentissage ou une proposition au registre des concepts, comme leçon.
4. Avant chaque commit, sur ses fichiers.

Un nœud ne lance pas une action refusée, et ne la reformule pas pour qu'elle passe : il le dit au développeur, qui répond, ou l'action passe par un kit (D10.INV-2). Le skill racine porte deux modules de la garde : `acceptable`, entier, qu'il lit, et `garde`, qui en recopie mot pour mot la vérification, la confrontation et les réponses, pour la session des autres nœuds et pour les agents qui agissent.

## 2. Refus, réponses et étapes des kits, au champ

| Enregistrement | Requis | Déposé par |
|---|---|---|
| `refus` | `ancre`, le nœud qui agit ; `garde`, `commandes`, `ecriture`, `perimetre` ou `lecons` ; `objet`, réduit à son nom ; `regles`, celles du noyau en tête | la garde, auteur `acceptable.mjs` |
| `retour`, nature `derogation` ou `faux-refus` | `vise`, le refus ; `par`, le nom du développeur ; `contenu`, son motif | `repondre`, lancé par le développeur |
| `kit` | `etape`, `remis`, `validé`, `appliqué`, `échec` ou `retour arrière` ; `environnement`, `dev` ou `demo` ; `manifeste`, `docs/demandes/<clé>/kits/<env>-<nnn>.json`, ou, depuis 1.9.0, `dev-<nnn>-<dépôt>.json` pour une application en plusieurs dépôts ; `empreinte`, celle du patch ; `par` pour une étape humaine | la garde, au nœud racine |

- Un refus a au plus une réponse, au nœud du refus. Une dérogation n'est admise que si chaque règle citée n'appartient qu'à des entrées du projet déclarées dérogeables, contrôle fait par `repondre` sur le bloc, comme l'orchestrateur : l'action passe alors une fois. Un faux refus laisse l'action refusée (D10.INV-3).
- `champ.mjs` contrôle ces enregistrements au dépôt et à la vérification : schéma fermé ; une réponse par refus ; aucune dérogation à un refus qui cite une règle du dépôt ; les étapes d'un kit dans leur ordre, remis, validé, appliqué ou échec, retour arrière, la règle du noyau commun.
- Le format garde son nom, `skill-ticket.observation/1` : un champ d'un arbre antérieur reste valide, et aucun de ses nœuds ne dépose ces enregistrements.
- La vue les montre (module `vue`) : un refus et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine ; le refus et la remise au calque d'ordre 1, les étapes du développeur au calque humain.

## 3. Kits dev et démo du skill racine

| Kit | Patch | Confrontation | Manifeste |
|---|---|---|---|
| dev | les commits de l'arbre depuis leur base, par défaut le point de divergence avec la branche d'intégration, hors de `docs/c7e/` et du dossier des kits, comme le kit dev de l'orchestrateur ; depuis 1.9.0, ceux du dépôt de l'application qu'on nomme, hors des fichiers des systèmes, ses chemins à lui | fichiers écrits ; noms et lignes ajoutées, aux motifs de secrets | `docs/demandes/<clé>/kits/dev-<nnn>.json`, environnement `dev` ; depuis 1.9.0, `dev-<nnn>-<dépôt>.json` pour une application en plusieurs dépôts, dans le dépôt de tickets |
| démo | les données de démonstration que cite le recensement démo, que les feuilles déposent dans leur dossier, et leur nettoyage, `docs/demandes/<clé>/kits/demo/nettoyage.sql`, qu'écrit le rédacteur à la clôture : un patch de données, comme le kit test d'Agent2Test. Sans nettoyage, pas de kit : « kit démo incomplet : <données> sans son nettoyage, <chemin> ; sans lui, pas de retour arrière » | de même | `docs/demandes/<clé>/kits/demo-<nnn>.json`, environnement `demo` |

- Chaque manifeste est au format `socle-acceptable.kit/1` : `generateur-skill-ticket` à la version qui a produit l'arbre, le noyau épinglé, `confrontation` `{ fichiers, commandes: 0 }`, `retourArriere` `{ prepare: true, verifie: false }`. Aucun kit ne porte de commande : la fabrication de l'hôte l'applique, avec son retour arrière.
- Un kit refusé n'a pas de manifeste ; son refus va au champ, ancré au nœud racine.
- Le développeur seul valide un kit, à l'empreinte de son patch, et déclare son application, son échec ou son retour arrière ; un patch modifié depuis la remise n'est plus le kit validé ; aucune IA n'applique un kit (D10.INV-4).
- Le kit test reste celui d'Agent2Test, que la remise ouvre. Les trois recensements `skill-ticket.kit/1` restent, pour la remise à Agent2Test ; les commandes du recensement démo disent comment la fabrication lance la démo, et aucun nœud ne les lance.
- À la clôture : les recensements et la remise s'écrivent, puis se contrôlent seuls, `verifier-kits.mjs … --recensements` ; le rédacteur écrit le nettoyage ; la racine remet les deux kits ; `verifier-kits.mjs` contrôle alors le tout, pour un arbre produit en 1.8.0 ou après les deux manifestes, l'empreinte de leur patch et le noyau inclus (module `documents-kits`).
- Les kits, recensements, patchs et manifestes, ne se commitent pas avant la campagne d'Agent2Test.

## 4. La démo, jouée par scenario-playwright

La feuille front ne capture plus l'écran livré : elle teste, son outil de bout en bout servant le front sur une API simulée, et analyse toujours l'image de l'objectif (`analyse-image.md`). Le recensement démo cite, par scénario du parcours, son image de l'objectif ou `null`, et `capture` à `null` : la capture se prend sur la démo.

1. La clôture remet les kits dev et démo. Le développeur les valide ; la fabrication les applique ; il le déclare.
2. Il lance la démo avec scenario-playwright, `/scenario:demo` de son agent, sur l'adresse de l'environnement de démonstration ; elle refuse tant que le dernier kit démo de l'arbre n'est pas appliqué au champ.
3. Chaque scénario du parcours s'importe du fichier Gherkin de l'arbre, se traduit et se ratifie comme tout scénario, avec une étape qui le capture, puis se joue en campagne, dans l'ordre du parcours.
4. Pour chaque scénario qui a une image de l'objectif, l'agent de scenario-playwright décrit les écarts entre la capture et l'image, marqué d'origine IA ; une page autonome montre la capture, l'image et la description ; puis le développeur juge, conforme ou écart, avec son motif. Le tout s'écrit dans `docs/demandes/<clé>/kits/demo/comparaison.json`.
5. La racine, relancée, relève la comparaison au champ : `champ.mjs relever-demo docs/demandes/<clé> --noeud <clé> --auteur ticket-<clé>`. Le développeur déclare ensuite le retour arrière du kit démo, son nettoyage.

**Format `skill-ticket.demo/1`** (E3), fermé, que définit le générateur et que produit scenario-playwright, qui le référence ; le générateur ne référence pas scenario-playwright :

| Champ | Contenu |
|---|---|
| `format`, `cle` | `skill-ticket.demo/1`, la clé de l'arbre |
| `kit` | `{ manifeste, empreinte }` du kit démo appliqué |
| `campagne` | le rapport de la campagne jouée, `campagne.json`, dans le projet |
| `scenarios[]` | par scénario du parcours : `scenario` ; `jeu`, `conforme`, `non-conforme` ou `bloque` ; `capture`, `{ chemin, sha256 }` ou `null` ; `image`, l'image de l'objectif ou `null` ; `description`, `{ texte, origine: "ia" }`, `null` sans image ; `jugement`, `{ verdict: conforme }` ou `{ verdict: ecart, motif }`, avec `par`, le nom de qui juge, après la description |

Le relevé : une observation d'ordre 1 par scénario, preuve `rapport`, la comparaison et son empreinte, sur l'ancre du scénario ; conforme si le scénario est joué conforme et, avec une image, jugé conforme ; écart sinon, qui menace les critères qu'il prouve. Un scénario sans image se joue et se capture : conforme s'il est joué conforme, sans comparaison. Une comparaison se relève une fois, après l'application déclarée de son kit démo et avant son retour arrière ; `champ.mjs` la contrôle au schéma fermé, et contre le recensement démo.

## 5. Export

Le champ s'exporte selon la section 6.1 étendue du socle d'observation 1.8.0 (module `observation`) : un refus en enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde, l'invariant cité préfixé et `cible` `specification`, une règle du projet restant dans l'instance ; une dérogation en enveloppe `derogation`, un faux refus en décision, qui visent l'enveloppe du refus ; une étape de kit, motif `kit-dev` ou `kit-demo`, ancrée au kit, l'empreinte salée de l'empreinte de son patch. L'objet refusé, le nom, le motif, le chemin d'un kit et l'empreinte de son patch ne sortent pas. L'observatoire 1.9.0 compte les kits démo appliqués sans nettoyage déclaré.

## 6. Limites

- La garde est un outil que la consigne appelle : une action qu'un nœud ne lui soumet pas lui échappe (`socle-acceptable:SA6.INV-1`). Sa lecture des commandes est celle de l'orchestrateur, avec la même limite : un script, un alias, une fonction, `ssh`, `watch` ou `find -exec` lui échappent.
- Le kit démo est un patch de données : le code atteint l'environnement de démonstration par la fabrication, hors du kit.
- La démo se lance par le développeur, sur une adresse qu'il donne : aucun système ne la déclenche à l'application du kit.
- La description des écarts par l'IA aide le jugement, sans le remplacer : elle ne sort pas de l'instance.
- Un arbre produit avant 1.8.0 garde ses outils : la méthode recopiée, sans garde du noyau.

## 7. Recette

La recette bâtit des projets d'épreuve, l'arbre ABCDE-3620 installé, et rejoue la clôture du projet résolu, dont les kits se recalculent à l'octet près.

| Invariant | Preuves |
|---|---|
| D10.INV-1 | `tests/acceptable.test.mjs` : « D10.INV-1 : chaque nœud vérifie l'épinglage du noyau inclus ; un bloc absent ou altéré l'arrête, et un projet sans bloc ne reçoit pas d'arbre » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; `tests/generer.test.mjs` : « 1.8.0 : la boîte à outils suit le socle de l'acceptable qu'inclut l'orchestrateur » ; `tests/bout-en-bout.test.mjs` : « bout en bout : les contrôles des consignes passent sur la résolution, avec les scripts du skill racine installé » ; `tests/generer.test.mjs` : « 1.8.0 : le module garde pour les nœuds et les agents qui agissent, recopié du module acceptable ; le module acceptable entier pour la racine ; la boîte à outils porte la garde, le noyau commun identique à celui de l'orchestrateur et le socle de l'acceptable » |
| D10.INV-2 | `tests/acceptable.test.mjs` : « D10.INV-2 : une action d'un nœud se confronte avant son exécution, lieux de l'arbre compris ; un refus cite ses règles, celles du noyau en tête, et se dépose au champ » ; `tests/champ.test.mjs` : « schéma fermé, depuis 1.8.0 : dépôt refusé » ; `tests/vue.test.mjs` : « 1.8.0 : un refus de la garde et sa réponse sur l'ancre de son nœud, les étapes des kits sur le nœud racine ; la remise et le refus à l'ordre 1, les étapes du développeur au calque humain » |
| D10.INV-3 | `tests/acceptable.test.mjs` : « D10.INV-3 : seul le développeur répond à un refus ; aucune règle du noyau ni de la méthode ne se déroge, une seule réponse par refus » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; `tests/champ.test.mjs` : « schéma fermé, depuis 1.8.0 : une réponse par refus, au nœud du refus ; aucune dérogation à une règle du dépôt ; les étapes d'un kit dans leur ordre » ; `tests/observation.test.mjs` : « D9, depuis 1.8.0 : les refus de la garde, les réponses du développeur et les étapes des kits s'exportent selon la section 6.1 étendue du socle » |
| D10.INV-4 | `tests/acceptable.test.mjs` : « D10.INV-4 : les kits dev et démo de la racine se remettent confrontés, au contrat socle-acceptable.kit/1 ; le développeur seul les valide et déclare leur application » ; « D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur » ; « P15 : la comparaison suit le recensement démo » ; « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls, avant les kits dev et démo au contrat, que le contrôle suivant exige » |

Critère P15 : `tests/acceptable.test.mjs`, « P15 : la comparaison de la démo se relève au champ, une observation par scénario, après l'application déclarée du kit démo » et « P15 : sur le projet résolu, la clôture se rejoue ». Ce que fait le modèle dans Gemini CLI, confronter au bon moment et dire un refus au développeur, s'éprouve sur le poste, à chaque ticket réel (module `installation`).
