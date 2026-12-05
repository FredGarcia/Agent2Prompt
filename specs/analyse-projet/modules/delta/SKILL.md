---
name: delta
description: Comparaison de deux analyses du même projet (D6) : constats résolus, nouveaux, persistants ou de règle changée par identifiant stable, état des axes avant et après, décisions du développeur sur les recommandations précédentes et sort de leurs constats ; outil delta.mjs du clone du dépôt, rapport d'évolution et delta.json. À lire au cadrage d'une analyse qui en suit une autre, et avant de produire ou de lire un delta.
dimensions: [D6]
status: active
---

# Module `delta` (D6)

Une analyse est une photographie. Répétée, elle devient une mesure de l'évolution : les recommandations retenues ont-elles résolu les constats qu'elles visaient, lesquelles le développeur a-t-il écartées, et quels constats sont apparus ? C'est la boucle de rétroaction du système : l'Environnement, les équipes et les experts qui ont exécuté les plans, redevient Élément de l'analyse suivante. Ce module dit comment le delta se calcule, ce qu'il dit des recommandations et ce qu'il ne décide pas. Actif depuis la version 1.1.0 ; en 1.0.x, l'analyste ne produisait pas de comparaison.

## 1. Principe

```mermaid
flowchart LR
  A1["analyse.json<br/>analyse précédente"] --> CMP["comparaison<br/>par identifiant stable"]
  A2["analyse.json<br/>analyse courante,<br/>bloc suite : décisions du développeur"] --> CMP
  CMP --> RES["résolus<br/>présents avant, absents après"]
  CMP --> NEW["nouveaux<br/>absents avant, présents après"]
  CMP --> PERS["persistants<br/>présents dans les deux"]
  CMP --> REG["règle changée<br/>absents après, leur skill<br/>a changé de version"]
  CMP --> AX["axes<br/>état avant et après"]
  CMP --> REC["recommandations précédentes<br/>décision et sort"]
```

Les points d'extension E1 à E3, actifs depuis 1.0.0, rendent cette comparaison possible : l'identifiant stable d'un constat, sans numéro de ligne, rapproche le même défaut dans deux analyses ; l'annexe `analyse.json` au schéma versionné se compare par programme ; les versions du skill, du socle et des experts, et les révisions Git des dépôts, distinguent un constat résolu d'un constat disparu parce que la règle a changé.

## 2. Les décisions du développeur, au cadrage (D6.INV-2)

Quand une analyse en suit une autre, le cadrage (module `cadrage`, § 1) demande l'annexe de l'analyse précédente et, pour chacune de ses recommandations, la décision du développeur :

| Décision | Sens |
|---|---|
| `retenue` | il a décidé de la suivre, qu'elle soit faite ou en cours |
| `ecartee` | il ne la suivra pas ; sa raison, dans ses mots |
| `reportee` | plus tard ; sa raison, dans ses mots |

Les décisions s'écrivent dans le bloc `suite` de l'annexe de l'analyse courante (module `rapport`, § 6, schéma 2), avec la date et les révisions de l'analyse précédente. Une recommandation sur laquelle le développeur ne s'est pas prononcé n'y figure pas : elle sera `sans_decision`. Ni l'analyste ni l'outil ne décident à sa place, et une raison n'est jamais complétée.

## 3. Le delta

L'outil `outils/delta.mjs`, dans le clone du dépôt Agent2Prompt, calcule le delta ; l'analyste, qui n'a pas l'outil dans sa transmission, applique les mêmes règles à la main, ou donne la commande au développeur :

```bash
node specs/analyse-projet/outils/delta.mjs <precedente>/analyse.json <courante>/analyse.json [--sortie <dossier>] [--json]
```

Il écrit `delta.json` et `delta.md`, le rapport d'évolution, à côté de l'annexe courante, ou dans le dossier de `--sortie` ; `--json` l'écrit sur la sortie standard sans rien écrire sur le disque. Il ne lit que les deux annexes, et n'écrit jamais dans le projet analysé (D1.INV-2). Codes de sortie : 0 ; 1 pour un refus ; 2 pour un usage incorrect.

### 3.1 Les constats (D6.INV-1, D6.INV-3)

- Deux analyses du **même projet** : au moins une source, un dépôt, de même nom dans les deux ; sinon le delta est refusé.
- Chaque constat de l'une ou de l'autre est classé une fois, par son identifiant stable, dans l'ordre de ces identifiants :

| Classe | Sens |
|---|---|
| `resolu` | présent avant, absent après, et le skill de sa règle n'a pas changé de version |
| `nouveau` | absent avant, présent après |
| `persistant` | présent dans les deux ; sa gravité avant et après sont dites |
| `regle_changee` | présent avant, absent après, et le skill de sa règle a changé de version entre les deux analyses |

- Le **skill d'une règle** se lit dans la règle : `java:D4.INV-2` vient de `java`, `SC4.INV-3` du socle back-front, une règle sans préfixe de l'analyste lui-même. Les versions changées sont celles du skill, du socle et des experts référencés, lues dans les deux annexes (E3).
- Un **déplacement probable**, un constat résolu et un constat nouveau de même axe, de même règle et de même dépôt à des emplacements différents, est signalé, et c'est tout : le résolu reste résolu, le nouveau reste nouveau, et le développeur tranche.
- Chaque **axe** a son état avant et après, et le sens, `ameliore`, `degrade`, `inchange`, `non_comparable` quand un des deux états est `non_evalue` ou `echantillonne`, `nouveau` ou `disparu` quand l'axe n'est évalué que d'un côté.
- À entrées identiques, le même delta, octet pour octet : les listes sont triées, et rien n'y dépend de l'heure.

### 3.2 Les recommandations précédentes (D6.INV-2)

Pour chaque recommandation de l'analyse précédente, le delta dit la décision du développeur et le sort de ses constats :

| Sort | Quand |
|---|---|
| `suivie` | retenue, et ses constats sont tous résolus |
| `en_cours` | retenue, et au moins un de ses constats persiste |
| `indecidable` | retenue, aucun constat persistant ni résolu : tous de règle changée |
| `ecartee` | écartée par le développeur, quels que soient ses constats |
| `reportee` | reportée par le développeur |
| `sans_decision` | le développeur ne s'est pas prononcé, ou l'annexe courante n'a pas de bloc `suite` |

Une recommandation sans décision reste sans décision, même si ses constats sont résolus : le sort se lit dans les constats, la décision ne vient que du développeur. C'est le signal du catalogue du dépôt (`EVOLUTION.md`, section 10.6) : les recommandations retenues ou écartées, lues avec les constats qui les fondent. Il reste dans le dossier de l'analyse : rien ne sort de l'instance.

### 3.3 `delta.json`, schéma 1, et le rapport d'évolution (D6.INV-4)

```json
{
  "schemaVersion": 1,
  "skill": { "name": "analyse-projet", "version": "1.1.0" },
  "analyses": {
    "precedente": { "generatedAt": "2026-10-20T09:00:00Z", "skill": { "name": "analyse-projet", "version": "1.0.2" }, "references": { "socle-back-front": "1.0.1", "java": "1.1.1", "angular": "1.0.1" }, "sources": [{ "id": "S1", "nom": "acme-api", "revision": "9f2c1e7" }] },
    "courante": { "generatedAt": "2026-12-01T09:00:00Z", "skill": { "name": "analyse-projet", "version": "1.1.0" }, "references": { "socle-back-front": "1.0.1", "java": "1.2.0", "angular": "1.0.1" }, "sources": [{ "id": "S1", "nom": "acme-api", "revision": "c0ffee1" }] }
  },
  "sourcesCommunes": ["acme-api"],
  "versionsChangees": ["analyse-projet", "java"],
  "constats": {
    "resolus": [{ "stableId": "AX6.SC4.INV-3@back:src/main/java/com/acme/shared/security/SecurityConfig.java", "id": "F03", "axe": "AX6", "regle": "SC4.INV-3", "gravite": "bloquant" }],
    "nouveaux": [],
    "persistants": [{ "stableId": "AX7.java:D4.INV-2@back:src/main/resources/application.yml", "id": "F07", "axe": "AX7", "regle": "java:D4.INV-2", "gravite": "majeur", "idApres": "F04", "graviteApres": "majeur" }],
    "regleChangee": [{ "stableId": "AX7.java:D4.INV-6@back:src/main/java/com/acme/order/application/OrderService.java", "id": "F09", "axe": "AX7", "regle": "java:D4.INV-6", "gravite": "majeur", "skill": "java" }],
    "deplacementsProbables": []
  },
  "axes": [{ "id": "AX6", "avant": "critique", "apres": "a_surveiller", "sens": "ameliore" }, { "id": "AX7", "avant": "a_risque", "apres": "a_risque", "sens": "inchange" }],
  "recommandations": [
    { "id": "R02", "decision": "retenue", "raison": null, "constats": { "resolus": ["AX6.SC4.INV-3@back:src/main/java/com/acme/shared/security/SecurityConfig.java"], "persistants": [], "regleChangee": [] }, "sort": "suivie" },
    { "id": "R03", "decision": "ecartee", "raison": "open-in-view est posé dans le profil prod", "constats": { "resolus": [], "persistants": ["AX7.java:D4.INV-2@back:src/main/resources/application.yml"], "regleChangee": [] }, "sort": "ecartee" }
  ],
  "limites": ["versions changées entre les deux analyses, analyse-projet, java : un constat de ces règles absent de l'analyse courante est de règle changée, pas résolu"]
}
```

Le rapport d'évolution, `delta.md`, dit les mêmes nombres et les mêmes identifiants : synthèse, axes, recommandations précédentes avec leur décision, leur raison et leur sort, puis les constats par classe, les déplacements probables et les limites. Une annexe précédente au schéma 1 se compare aussi ; une annexe courante sans bloc `suite` donne un delta où toute recommandation est `sans_decision`, et la limite le dit.

## 4. Ce que le delta ne fait pas

- Il ne décide pas : ni une recommandation retenue, ni un déplacement rapproché, ni une règle changée tenue pour résolue.
- Il ne lit pas le projet : seulement deux annexes. Un constat résolu l'est au sens de l'analyse courante, qui a pu lire moins que la précédente ; les limites des deux rapports se lisent avec lui.
- Il ne compare pas deux projets, ni deux analyses de périmètres sans dépôt commun.

## 5. Pièges connus

- **Décision devinée** : « les constats sont résolus, donc la recommandation est retenue ». Non : sans décision du développeur, `sans_decision`.
- **Règle changée tenue pour résolue** : un constat `java` qui disparaît quand `java` change de version n'est pas une correction.
- **Déplacement rapproché** : un fichier renommé donne un résolu et un nouveau ; le delta le signale, il ne les fusionne pas.
- **Delta écrit dans le projet** : le delta va à côté du rapport, dans le dossier de l'analyse.

## 6. Recette

| Invariant | Tests |
|---|---|
| D6.INV-1 | `tests/delta.test.mjs` : « D6 : deux analyses du même projet se comparent par identifiant stable, chaque constat classé une fois, résolu, nouveau ou persistant, les axes avant et après ; à entrées identiques, le même delta » |
| D6.INV-2 | `tests/delta.test.mjs` : « D6 : chaque recommandation précédente porte la décision du développeur, retenue, écartée ou reportée, ou sans décision, et le sort de ses constats ; une décision ne vient jamais de l'outil » |
| D6.INV-3 | `tests/delta.test.mjs` : « D6 : un skill qui a changé de version rend ses constats absents de règle changée, pas résolus ; un déplacement probable se signale sans se rapprocher » |
| D6.INV-4 | `tests/delta.test.mjs` : « D6 : le rapport d'évolution dit les mêmes nombres et identifiants que delta.json, et la ligne de commande n'écrit qu'à côté de l'annexe courante, ou là où on le lui dit » ; « D6 : une annexe hors schéma, deux projets différents ou une décision sur une recommandation inconnue sont refusés ; l'annexe de l'exemple du module rapport se lit » |

La recette tourne depuis la racine du clone : `node --test "specs/analyse-projet/tests/*.test.mjs"` ; la CI `recette-analyse-projet.yml` la joue sous Linux et sous Windows.

## 7. Contrôle de sortie

Avant de remettre un delta, l'analyste vérifie :

- les deux annexes sont celles du même projet, et le bloc `suite` de l'annexe courante porte les décisions que le développeur a dites, et elles seules (D6.INV-2) ;
- chaque constat est classé une fois, les versions changées sont dites et leurs constats absents sont de règle changée (D6.INV-1, D6.INV-3) ;
- `delta.json` et `delta.md` disent les mêmes nombres, et sont écrits dans le dossier de l'analyse, pas dans le projet (D6.INV-4).
