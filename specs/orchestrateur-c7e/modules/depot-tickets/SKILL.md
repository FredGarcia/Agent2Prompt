---
name: depot-tickets
description: Dimension D14, le dépôt de tickets de l'orchestrateur (les dépôts de l'application, back et front, objets des tickets, restent intègres et ne reçoivent que le livrable de chaque ticket ; le dépôt de tickets, un par application, local, sans dépôt distant, jamais poussé, porte docs/c7e/, docs/demandes/ et docs/sonar/, le skill, les réglages de Gemini CLI, qui s'y lance avec les dépôts de l'application inclus, et le sel de l'instance ; chaque outil qui écrit passe sa garde ; la reprise recopie les fichiers des systèmes d'un dépôt de l'application, avec un point de reprise pour l'export). À lire à l'installation, au démarrage d'une session, avant un kit ou un export, et pour reprendre un projet installé avant 3.12.0.
dimensions: [D14]
status: active
---

# Module `depot-tickets` (D14)

Ce module tient la règle du développeur : « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant le dépôt qui fait l'objet de tickets. Le système prend en entrée une application, un back Java, Liquibase et PostgreSQL et un front Angular, et ses tickets, de l'analyse préalable jusqu'à la démonstration finale au demandeur. « Le dépôt de l'application reste intègre, et le dépôt de tickets en local et à la disposition du système C7E pour gérer chacune des étapes. » L'orchestrateur tient le dépôt de tickets ; chaque skill qui écrit dans le projet reprend la règle.

## 1. Deux sortes de dépôts

| Dépôt | Ce qu'il reçoit | Où |
|---|---|---|
| **Le dépôt de l'application**, back ou front, objet des tickets | le livrable de chaque ticket, son code et les tests qu'il demande, sur la branche du ticket, par les commits des slots É1 à É6, que le développeur relit et pousse lui-même (D14.INV-1) | là où l'équipe le clone ; il garde ses dépôts distants |
| **Le dépôt de tickets**, un par application, son back et son front ensemble | tout ce que les systèmes écrivent : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, les journaux d'enveloppes et leurs têtes, les campagnes, les kits ; le skill installé ; les réglages de Gemini CLI ; le sel de l'instance dans son répertoire Git commun ; les commits `[É7-C7E]` (D14.INV-2) | sur le poste, à côté des dépôts de l'application, aucun dans l'arbre de l'autre ; jamais de dépôt distant |

Le dépôt de tickets se reconnaît à `docs/c7e/depots.json`, au format fermé `orchestrateur-c7e.depots/1` :

```json
{
  "format": "orchestrateur-c7e.depots/1",
  "application": [
    { "nom": "back", "chemin": "../application-back" },
    { "nom": "front", "chemin": "../application-front" }
  ]
}
```

Chaque nom, en minuscules et tirets, désigne un dépôt de l'application ; chaque chemin, relatif au dépôt de tickets ou absolu, mène à la racine de son dépôt Git. Une application en un seul dépôt n'en déclare qu'un.

## 2. Création (D14.INV-2)

Une fois par application, depuis le clone du dépôt Agent2Prompt, le développeur lance :

```bash
node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer --projet <dépôt de tickets> --application back=<chemin> --application front=<chemin>
```

L'outil initialise le dépôt Git s'il ne l'est pas encore, refuse un dossier qui a un dépôt distant ou qui est dans l'arbre d'un autre dépôt Git, refuse un dépôt de l'application qui ne serait pas à côté de lui, écrit `docs/c7e/depots.json` et, dans `.gemini/settings.json`, `context.includeDirectories`, les racines des dépôts de l'application, en gardant les autres réglages. Il ne commite rien et n'écrit rien dans un dépôt de l'application. Le skill s'installe ensuite dans le dépôt de tickets, par l'installateur du dépôt Agent2Prompt, comme avant dans le projet (§ 11.3 du skill), et Gemini CLI s'y lance : les dépôts de l'application sont dans son espace de travail, par ces réglages ou par `gemini --include-directories <back>,<front>`.

## 3. Garde (D14.INV-3)

Chaque outil de l'orchestrateur qui écrit, l'export, le kit, la garde de l'acceptable et la campagne quand elle ratifie ou écrit son résultat, vérifie d'abord le dépôt de tickets, et s'arrête sans rien écrire sur un écart :

| Écart | Ce qu'il dit |
|---|---|
| hors de Git | le dépôt de tickets est un dépôt Git du poste |
| un dépôt distant | il reste sur le poste et ne se pousse jamais ; le développeur le retire par `git remote remove` |
| `docs/c7e/depots.json` absent ou mal formé | ce n'est pas un dépôt de tickets ; `depot-tickets.mjs creer` le crée |
| un dépôt de l'application introuvable, hors de Git, ou l'un dans l'arbre de l'autre | les deux se placent côte à côte |
| un dépôt de l'application qui suit, ou porte dans son arbre de travail, un fichier de `docs/c7e/`, `docs/demandes/` ou `docs/sonar/` | ces fichiers vont au dépôt de tickets, par la reprise (section 5), puis le développeur les en retire par un commit |

`depot-tickets.mjs verifier` dit le même résultat au développeur. Au début de chaque session, `acceptable.mjs verifier` passe cette garde avant l'épinglage du noyau : une session lancée ailleurs que dans un dépôt de tickets conforme s'arrête.

La garde de l'acceptable (module `acceptable`, section 2) porte deux entrées de la méthode qui citent cette dimension. Propres à l'orchestrateur, elles ne sont pas dans le noyau commun, `outils/noyau.mjs`, que le générateur de skills de ticket recopie : l'outil les ajoute au bloc du projet une fois celui-ci vérifié, et leurs règles, du dépôt, ne se dérogent pas (D13.INV-3).

- l'écriture, dans un dépôt de l'application, de ce qui n'est pas le livrable : `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore`, lieu `application-hors-livrable`, que la garde tire de `docs/c7e/depots.json`, règle `orchestrateur-c7e:D14.INV-1` ;
- `git remote`, toute sous-commande, règle `orchestrateur-c7e:D14.INV-2` : l'IA n'ajoute ni ne consulte de dépôt distant ; `git push` reste refusé par D4.INV-3.

## 4. Le kit dev depuis le dépôt de tickets

`kit.mjs kit --projet <dépôt de tickets> --ticket <clé> [--depot <nom>] [--base <révision>]` lit la branche du ticket dans le dépôt de l'application qu'on nomme, requis s'il y en a plusieurs, et le kit s'écrit dans le dépôt de tickets, `docs/demandes/<CLÉ>/kits/` : `dev-<nnn>` pour une application en un dépôt, `dev-<nnn>-<nom>` sinon, un kit par dépôt, que la fabrication applique au sien. Les chemins du patch sont ceux du dépôt de l'application : les lieux du projet s'y résolvent, et `application-hors-livrable` s'y ajoute. Rien n'est écrit dans un dépôt de l'application.

## 5. Reprise (D14.INV-4)

Pour un projet installé avant 3.12.0, dont le dépôt de l'application suit encore les fichiers des systèmes, une fois par dépôt de l'application qui en porte :

```bash
node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre --projet <dépôt de tickets> --depuis <nom> [--essai]
```

1. Le dépôt de l'application est sur sa branche d'intégration, ses fichiers des systèmes tous commités : sinon la reprise s'arrête.
2. Les fichiers de `docs/c7e/`, `docs/demandes/` et `docs/sonar/`, tels que son dernier commit les porte, se recopient dans le dépôt de tickets ; un chemin qui y existe déjà arrête tout.
3. Le sel de l'instance se recopie, s'il en a un et que le dépôt de tickets n'en a pas ; deux sels différents feraient deux instances, et arrêtent tout.
4. Le journal d'enveloppes de l'orchestrateur, recopié, se complète de ce que l'historique du dépôt de l'application n'avait pas encore exporté : l'export lit encore cet historique, une dernière fois, et écrit dans le dépôt de tickets.
5. Le point de reprise, `docs/c7e/reprise.json`, au format fermé `orchestrateur-c7e.reprise/1`, se pose quand le registre des concepts est repris : `{ format, depuis: { depot, commit }, concepts }`, le nom et le commit du dépôt de l'application, et le nombre des événements du registre des concepts que son historique a donnés.
6. Le tout se commite dans le dépôt de tickets, d'un seul commit.
7. L'outil liste les chemins à retirer du dépôt de l'application. Ce retrait est un commit du développeur, qu'il pousse selon les règles de l'équipe ; ni l'outil ni l'IA ne le font.

Le skill, le fichier de démarrage et les réglages de Gemini CLI d'une installation antérieure, masqués à Git, ne se reprennent pas : ils s'installent à nouveau dans le dépôt de tickets (§ 11.3 du skill), et le développeur retire ceux du dépôt de l'application.

L'essai dit les comptes, sans rien écrire. Depuis le point de reprise, l'export lit l'historique du dépôt de tickets à partir du commit qui l'a posé : le registre repris en est la base, et les événements suivants se numérotent après ceux du dépôt de l'application ; ceux d'avant, déjà exportés, ne se recalculent plus, et une décision qui suit vise la proposition d'avant la reprise que le journal porte (module `observation`).

## 6. Limites

- La règle ne couvre que ce que font les systèmes : un commit du développeur reste le sien.
- Le dépôt de tickets n'existe que sur le poste. Un poste perdu l'emporte, avec ses registres ; la sauvegarde reste au développeur, hors de tout dépôt distant.
- Gemini CLI lit les dépôts de l'application par son espace de travail à plusieurs dossiers ; une version qui en changerait les réglages demanderait de le relancer avec `--include-directories`.
- Avec le kit `agents-paralleles-gitlab`, un worktree se nomme comme un dépôt de l'application, et le dépôt de tickets se crée dans la racine du kit, à côté des worktrees, hors d'eux ; `creer`, relancé, change les dépôts qu'il nomme. Le reste de l'articulation avec les commandes du kit est à venir.
- `agent-tdd-jira` 1.4.0, `sonarqube` 1.2.0 et Agent2Dev 1.6.0 reprennent cette règle, chacun par sa dimension « dépôt de tickets », et Agent2Test 1.7.2 lit la remise multi-dépôts, `agent2test.remise/2` : la troisième livraison du jalon J2c, passée avant la deuxième. Le générateur de skills de ticket 1.9.0 la reprend aussi, par sa dimension D12, la deuxième livraison : ses outils qui écrivent et la garde de ses arbres passent `outils/depots.mjs`, qu'il recopie à l'identique dans le skill racine de chaque arbre, la garde de ses arbres porte ses propres entrées, qui citent sa dimension D12, et ses skills de ticket ne recopient pas les invariants de D14. L'observatoire la reprend depuis 1.16.0, par sa dimension D15 : il n'inscrit que le dépôt de tickets d'une application, et l'export du binôme n'écrit que dans lui. `scenario-playwright` la reprend depuis 1.8.0, par sa dimension D23 : chaque commande qui écrit passe d'abord `scripts/depots.mjs`, copie identique de `outils/depots.mjs`, et un dépôt de l'application ne reçoit que ses tests exportés.

## 7. Recette

| Invariant | Tests |
|---|---|
| D14.INV-1 | `tests/depot-tickets.test.mjs` : « D14.INV-1, D14.INV-2 : le dépôt de tickets se crée à côté de ses dépôts de l'application, sans dépôt distant ; il les nomme et règle Gemini CLI ; aucun dépôt de l'application n'est touché » ; « D14.INV-1 : la garde refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et à l'IA tout dépôt distant ; le livrable et le dépôt de tickets restent ouverts » ; « D14 : avec plusieurs dépôts de l'application, le kit lit la branche du ticket dans celui qu'on nomme et s'écrit dans le dépôt de tickets, un kit par dépôt » |
| D14.INV-2 | `tests/depot-tickets.test.mjs` : « D14.INV-1, D14.INV-2 : le dépôt de tickets se crée à côté de ses dépôts de l'application, sans dépôt distant ; il les nomme et règle Gemini CLI ; aucun dépôt de l'application n'est touché » ; « D14.INV-1 : la garde refuse d'écrire dans un dépôt de l'application ce qui n'est pas le livrable, et à l'IA tout dépôt distant ; le livrable et le dépôt de tickets restent ouverts » |
| D14.INV-3 | `tests/depot-tickets.test.mjs` : « D14.INV-3 : chaque outil qui écrit s'arrête sans rien écrire hors d'un dépôt de tickets conforme : un dépôt distant, un dépôt de l'application qui suit ou porte un fichier des systèmes, introuvable, ou pas de depots.json » |
| D14.INV-4 | `tests/depot-tickets.test.mjs` : « D14.INV-4 : la reprise recopie les fichiers des systèmes d'un dépôt de l'application, leur journal complété et le sel, avec le point de reprise ; l'export continue sans rien réexporter ; le dépôt de l'application reste intact » |
