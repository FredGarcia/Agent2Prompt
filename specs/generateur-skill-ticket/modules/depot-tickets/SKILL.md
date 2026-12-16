---
name: depot-tickets
description: Dépôt de tickets du générateur de skills de ticket, dimension D12 (depuis 1.9.0, tout ce qu'écrivent le générateur et ses arbres va au dépôt de tickets de l'application, que tient l'orchestrateur C7E, sa dimension D14, les dépôts de l'application, back et front, ne recevant que le livrable de chaque ticket ; garde de chaque outil qui écrit et de la vérification de chaque nœud, par outils/depots.mjs de l'orchestrateur, recopié à l'identique dans le skill racine ; écriture hors livrable et git remote refusés par la garde de l'arbre ; génération hors des dépôts de l'application ; kit dev par dépôt, recensement et remise agent2test.remise/2, multi-dépôts ; reprise d'un arbre installé dans un dépôt de l'application). À lire pour employer le générateur sur une application, et quand la garde du dépôt de tickets arrête un outil ou un nœud.
dimensions: [D12]
status: active
---

# Module `depot-tickets` (D12)

Ce module reprend, pour le générateur et ses arbres, la règle du développeur que tient l'orchestrateur C7E, sa dimension D14 : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets. L'application, son back et son front, a un dépôt de tickets, un dépôt Git du poste, sans dépôt distant, à côté de ses dépôts, qu'il nomme dans `docs/c7e/depots.json` ; l'orchestrateur le crée, par `depot-tickets.mjs creer` (son module `depot-tickets`, section 2). Le projet du générateur, le dossier où Gemini CLI se lance et où tout s'écrit, est ce dépôt de tickets.

Les skills de ticket ne recopient pas les invariants de D14 de l'orchestrateur : comme pour son acceptable, sa dimension D13, que l'arbre remplace par sa garde (D10), l'arbre applique le dépôt de tickets du générateur, et les refus de sa garde citent `generateur-skill-ticket:D12`.

## 1. Ce qui va où (D12.INV-1, D12.INV-2)

| Ce qui s'écrit | Où |
|---|---|
| les tickets de l'arbre, `docs/demandes/<clé>/arbre/` ; le champ ; les documents de la clé et leur commit ; les analyses et les remises des nœuds ; les kits, leurs recensements, leurs patchs et leurs manifestes ; la vue ; le relevé et le registre d'apprentissage ; le journal d'enveloppes et sa tête | le dépôt de tickets |
| les skills installés de l'arbre, ses agents, ses commandes et le relevé de l'installation, masqués à Git | `.gemini/` du dépôt de tickets |
| le sel de l'instance | le répertoire Git commun du dépôt de tickets |
| le livrable de chaque feuille, son code et ses tests, par ses commits | la branche du ticket, dans le dépôt de l'application de sa couche |
| les skills générés et leurs transmissions | le dossier de sortie de la génération, hors des dépôts de l'application |

La branche du ticket, celle de la clé racine, se crée dans le dépôt de tickets, où se commitent les documents de la clé, puis dans chaque dépôt de l'application que touche le ticket, au premier commit qu'il y reçoit. Un commit du livrable ne porte que du code et des tests ; un commit du domaine C7E, comme celui des documents, va au dépôt de tickets. Aucun fichier des systèmes, `docs/c7e/`, `docs/demandes/` ou `docs/sonar/`, ni skill, ni fichier de l'IA locale, `.gemini/`, `.skills/`, `GEMINI.md` ou `.geminiignore`, n'entre dans un dépôt de l'application.

## 2. La garde du dépôt de tickets (D12.INV-3)

La garde est celle de l'orchestrateur, `outils/depots.mjs`, et sa fonction `verifierDepotDeTickets` : le générateur ne l'écrit pas une seconde fois. Le skill racine de chaque arbre en porte la copie identique, à côté du noyau commun (D4.INV-3) ; les outils de l'arbre importent leur copie voisine, et, dans le dépôt Agent2Prompt, le module de l'orchestrateur, à sa place.

Chaque outil du générateur qui écrit la passe d'abord, et s'arrête sans rien écrire sur un écart :

| Outil | Ce qui passe la garde |
|---|---|
| `champ.mjs` | `deposer`, et `relever-demo`, qui dépose |
| `apprentissage.mjs` | `noter`, `qualifier`, `clore`, `registre proposer` et `registre decider` |
| `acceptable.mjs`, la garde de l'arbre | toutes ses commandes : `verifier`, au lancement de chaque nœud, commence par elle |
| `vue.mjs` | `generer`, quand il écrit la vue ; la vue d'un nœud et le modèle se lisent partout |
| `observation.mjs` | `exporter` |
| `installer-arbre.mjs` | `installer` et `retirer` ; `retirer --sans-archive`, qui n'écrit rien, se lance aussi ailleurs (section 5) |

Les écarts sont ceux de l'orchestrateur : hors de Git ; un dépôt distant ; `docs/c7e/depots.json` absent ou mal formé ; un dépôt de l'application introuvable, hors de Git, ou l'un dans l'arbre de l'autre ; un dépôt de l'application qui suit, ou porte dans son arbre de travail, un fichier des systèmes. L'outil les dit, « dépôt de tickets non conforme : <écart> », puis qu'il n'écrit rien ; la garde de l'arbre, « acceptable non conforme : dépôt de tickets : <écart> ».

La génération, `generer.mjs generer`, n'écrit rien dans un dépôt de l'application : quand l'arbre est dans un dépôt de tickets, son dossier de sortie n'est dans aucun des dépôts de l'application que celui-ci nomme, sinon elle s'arrête sans rien écrire (D12.INV-1). Un arbre hors d'un dépôt de tickets, comme ceux des exemples du dépôt Agent2Prompt, n'en nomme aucun.

## 3. La garde de l'arbre (D12.INV-1, D12.INV-2)

La garde de l'arbre, `acceptable.mjs` (module `acceptable`), porte deux entrées de la méthode du dépôt de tickets, qui citent cette dimension. Le noyau commun ne les porte pas, ni le bloc du projet : la garde les ajoute au bloc vérifié, en tête des listes du projet, avec le lieu qu'elles protègent, que dit `docs/c7e/depots.json`. Leurs règles, du dépôt, ne se dérogent pas (D10.INV-3).

- l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore` de chacun, lieu `application-hors-livrable`, règle `generateur-skill-ticket:D12.INV-1` ;
- `git remote`, toute sous-commande, règle `generateur-skill-ticket:D12.INV-2` : l'arbre n'ajoute ni ne consulte de dépôt distant ; `git push` reste refusé par `orchestrateur-c7e:D4.INV-3`.

Le livrable s'écrit sans refus dans le dépôt de l'application de sa couche, et le reste dans le dépôt de tickets : la garde confronte chaque écriture, son chemin donné depuis la racine du projet ou absolu, aux lieux qu'elle protège. Le compte « <n> entrées du projet » que donne `verifier` ne compte pas ces entrées de la méthode.

## 4. Le kit dev, son recensement et la remise (D12.INV-4)

| Ce qui suit les dépôts | Comment |
|---|---|
| le kit dev au contrat | `acceptable.mjs kit docs/demandes/<clé> --dev [--depot <nom>]` lit la branche du ticket dans le dépôt de l'application qu'on nomme, requis s'il y en a plusieurs, depuis sa base, par défaut le point de divergence avec sa branche d'intégration ; les chemins du patch sont ceux de ce dépôt. Le kit s'écrit dans le dépôt de tickets, `dev-<nnn>` pour une application en un dépôt, `dev-<nnn>-<nom>` sinon : un kit par dépôt que touche le ticket, que la fabrication de l'hôte applique au sien. Rien n'est écrit dans un dépôt de l'application. Le kit démo ne change pas : ses données et leur nettoyage sont dans le dépôt de tickets |
| le recensement dev, `kits/dev.json` | au format `skill-ticket.kit/1`, chaque commit du livrable nomme son dépôt de l'application, `depot`, champ facultatif du format, absent pour un arbre produit avant 1.9.0 ; un commit du domaine C7E, comme celui des documents de la clé, est au dépôt de tickets, sans `depot`. Un chemin des recensements part du dépôt de tickets ; un fichier d'un dépôt de l'application se cite par le nom de ce dépôt, puis son chemin dans ce dépôt : `back/src/…` |
| le contrôle, `verifier-kits.mjs` | avec `--depot`, chaque commit dans son dépôt, sur la branche du ticket et dans l'ordre, la tête et l'état de chaque dépôt, et la remise contre eux ; les kits dev au contrat, un par dépôt que touche le ticket |
| la remise à Agent2Test | au format `agent2test.remise/2`, multi-dépôts (Agent2Test 1.7.2, module `echange`, section 3.1) : le dépôt de tickets à son commit, celui des documents de la clé ; chaque dépôt de l'application que nomme `docs/c7e/depots.json`, une fois, à son commit, et la plage de changements de ceux que le ticket touche, et d'eux seuls |
| la clôture de l'apprentissage | `apprentissage.mjs clore` lit les commits du ticket dans le dépôt de tickets et dans chacun de ses dépôts de l'application, sur la branche qu'on donne, par défaut leur tête |

Un arbre produit avant 1.9.0 garde ses outils et ses formats : un seul dépôt, le projet, et la remise `agent2test.remise/1`, qu'Agent2Test lit toujours ; le contrôle des kits les reconnaît à la version du générateur que dit le manifeste du skill racine.

## 5. Reprise d'un arbre installé dans un dépôt de l'application

La reprise de l'orchestrateur (`depot-tickets.mjs reprendre`, son module `depot-tickets`, section 5) recopie déjà tout ce qu'il faut dans le dépôt de tickets : les fichiers de `docs/c7e/` et de `docs/demandes/` que suit le dépôt de l'application, champs, relevés, registre d'apprentissage et journal du générateur compris, et le sel de l'instance. L'export du générateur lit ces fichiers, non l'historique Git : il continue dans le dépôt de tickets, sans rien réexporter.

Un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ni dans le dépôt de tickets ni ailleurs. Ses outils précèdent la garde du dépôt de tickets : ils ne sont plus ceux du générateur, et l'installateur de l'arbre refuse ses copies, `--forcer` compris, sans rien écrire (D3.INV-1). Les installer quand même ferait tourner des outils qui écrivent sans cette garde, ce qu'interdit D12.INV-3, et, pour un arbre d'avant 1.8.0, sans la garde de l'acceptable, ce qu'interdit D10.INV-1. Il en sort donc en deux temps :

1. dans le dépôt de l'application, il se retire sans rien écrire, ni archive ni autre fichier : `installer-arbre.mjs retirer <clé> --sans-archive --workspace <dépôt de l'application>`. Avec l'archive, le retrait s'y arrête : il écrirait dans `docs/demandes/` ;
2. un ticket encore ouvert se génère à nouveau, à la version courante, depuis le dépôt de tickets, à partir de ses tickets repris ; un ticket clos n'a besoin de rien d'autre.

## 6. Limites

- La règle ne couvre que ce que font le générateur et ses arbres : un commit du développeur reste le sien.
- La garde de l'arbre ne voit que ce que l'arbre lui soumet ; Gemini CLI ne l'impose pas (module `acceptable`).
- Le dépôt de tickets n'existe que sur le poste ; sa sauvegarde reste au développeur, hors de tout dépôt distant.

## 7. Recette

La recette bâtit des dépôts de tickets d'épreuve, chacun avec ses dépôts de l'application à côté de lui, et des projets qui n'en sont pas ; elle rejoue la clôture du projet résolu, en trois dépôts, dont les kits se recalculent à l'octet près.

| Invariant | Preuves |
|---|---|
| D12.INV-1 | `tests/depot-tickets.test.mjs` : « D12.INV-1, D12.INV-2 : la garde de l'arbre refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et toute commande git remote, sans dérogation ; le livrable et le dépôt de tickets restent ouverts » ; « D12.INV-1 : la génération n'écrit rien dans un dépôt de l'application : son dossier de sortie, dans l'un de ceux que nomme le dépôt de tickets de l'arbre, est refusé » ; `tests/acceptable.test.mjs` : « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9 : écart relevé » |
| D12.INV-2 | `tests/depot-tickets.test.mjs` : « D12.INV-1, D12.INV-2 : la garde de l'arbre refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et toute commande git remote, sans dérogation ; le livrable et le dépôt de tickets restent ouverts » ; « D12.INV-3 : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme » |
| D12.INV-3 | `tests/depot-tickets.test.mjs` : « D12.INV-3 : chaque outil du générateur qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme : hors de Git, avec un dépôt distant, sans depots.json, ou avec un dépôt de l'application qui suit un fichier des systèmes » ; « D12 : un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, ses copies n'étant plus celles du générateur, et s'y retire sans rien écrire » ; `tests/observation.test.mjs` : « D9 : sans le sel, un journal existant arrête l'export, rien n'est écrit » ; `tests/apprentissage.test.mjs` : « D8 : la clôture relève les écarts entre le plan des commits et la branche, au niveau micro » ; `tests/vue.test.mjs` : « ligne de commande : generer, --noeud, --json, verifier, codes de sortie » |
| D12.INV-4 | `tests/acceptable.test.mjs` : « D10.INV-4 : les kits dev et démo de la racine se remettent confrontés, au contrat socle-acceptable.kit/1 » ; « P15 : sur le projet résolu, la clôture se rejoue » ; `tests/documents-kits.test.mjs` : « P9 : l'historique se reconstruit à l'identique, et le kit dev s'y vérifie avec --depot » ; « P9, depuis 1.9.0 : avec --depot, chaque dépôt de la remise à la tête qu'elle nomme » ; « P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls » ; `tests/apprentissage.test.mjs` : « D8 : la clôture relève les écarts entre le plan des commits et la branche, au niveau micro » |

Critère P16 : `tests/depot-tickets.test.mjs`, les quatre tests ci-dessus, et, sur le projet résolu, `tests/bout-en-bout.test.mjs`, « bout en bout : le retrait archive les transmissions, qui se vérifient et se mesurent comme les versionnées », qui vérifie que les dépôts de l'application restent intacts. Ce que fait le modèle dans Gemini CLI, écrire le livrable dans le bon dépôt et tout le reste dans le dépôt de tickets, s'éprouve sur le poste, à chaque ticket réel (module `installation`).
