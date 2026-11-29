---
name: mesure
description: Dimension D9, la campagne de mesure de la valeur de la méthode C7E. Un plan préenregistré, orchestrateur.campagne/1, de paires de tickets comparables en complexité et en criticité, l'un traité avec la méthode, l'autre sans, que le développeur ratifie et scelle avant toute évaluation ; une évaluation par ticket, orchestrateur.evaluation/1, par un évaluateur indépendant, une personne ou un autre modèle, qui mesure Q et R sur ce qui a été livré ; un verdict par indicateur, par le test du signe exact, une fois toutes les paires évaluées, indécidable sous dix paires ; un résultat publié avec sa méthode, ses limites et ses données. À lire pour préparer, mener ou lire une campagne.
dimensions: [D9]
status: active
---

# Module `mesure` (D9)

La méthode promet une meilleure qualité, une meilleure maîtrise des risques et une capitalisation. Tant qu'elles ne sont pas mesurées contre une base de comparaison, ces promesses restent des hypothèses (D7.INV-1). La campagne de mesure ferme la boucle au niveau de la méthode elle-même : l'Environnement, les équipes, le commanditaire, les évaluateurs, juge ce que la méthode fait au travail, et le registre des concepts en tire ses promotions et ses retraits, par revue humaine (D6). C'est le deuxième couplage du troisième ordre, entre description et pratique (`EVOLUTION.md` du dépôt Agent2Prompt, section 10.3).

## 1. Qui fait quoi

| Rôle | Ce qu'il fait |
|---|---|
| Le développeur | il choisit les paires, écrit le plan, le ratifie par la commande `ratifier`, traite les tickets, et lance `verifier` et `mesurer` |
| L'IA de l'orchestrateur | elle aide à préparer le plan et donne les commandes ; elle traite les tickets avec la méthode ; elle n'évalue aucun ticket de la campagne, ni ne ratifie, ni n'annonce un verdict que `mesurer` n'a pas rendu (scénarios R25 et R26) |
| L'évaluateur | une personne qui n'a ni traité un ticket de la campagne ni ratifié son plan, ou un modèle différent de chaque modèle qui a traité un ticket ; il écrit une évaluation par ticket, rien d'autre (D9.INV-2) |
| L'outil | `campagne.mjs`, dans le clone du dépôt Agent2Prompt : la transmission du skill ne le porte pas |

## 2. Le plan

Une campagne vit dans le projet, `docs/c7e/campagnes/<nom>/`, que le développeur versionne. Son plan, `plan.json`, suit le format fermé `orchestrateur.campagne/1` :

```json
{
  "format": "orchestrateur.campagne/1",
  "nom": "valeur-2027",
  "methode": "3.9.0",
  "traitants": [{ "nom": "Développeur" }, { "modele": "modele-de-session" }],
  "paires": [
    { "id": "P01", "avec": "ABCDE-3701", "sans": "ABCDE-3702", "complexite": "moyenne", "criticite": "haute" }
  ]
}
```

- `nom` : celui du dossier, en minuscules, chiffres et tirets.
- `methode` : la version de l'orchestrateur qui traite les tickets avec la méthode.
- `traitants` : ceux qui traitent les tickets, une personne par son nom, un modèle par le sien ; l'indépendance de l'évaluateur se juge contre eux.
- `paires` : chacune rapproche deux tickets comparables en complexité et en criticité, `faible`, `moyenne` ou `haute`, l'un traité avec la méthode, l'autre sans ; un ticket ne figure qu'une fois dans le plan. Une paire rapproche deux tickets, jamais le même ticket traité deux fois.

Le développeur ratifie le plan avant toute évaluation :

```
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs ratifier --campagne <nom> --par <nom> [--date AAAA-MM-JJ] --projet <dossier du projet>
```

La commande inscrit `ratification`, son nom, sa date et l'empreinte SHA-256, en JSON canonique, de la méthode, des traitants et des paires : le plan est scellé. Un plan changé depuis est refusé ; une campagne qui a déjà une évaluation ne se ratifie plus : aucune paire ne s'ajoute ni ne se retire en cours de route (D9.INV-1).

## 3. L'évaluation

Chaque ticket du plan reçoit une évaluation, `evaluations/<CLÉ>.md`, au format fermé `orchestrateur.evaluation/1`, datée au plus tôt du jour de la ratification :

```markdown
---
format: orchestrateur.evaluation/1
campagne: valeur-2027
paire: P01
ticket: ABCDE-3701
condition: avec
date: 2027-01-20
evaluateur: observateur-externe
modele: modele-evaluateur
conventions: 18/20
cas-limites: 5/6
dependances: 7/8
---

## Constats

- Les points de l'évaluateur, sans secret ni donnée personnelle.
```

- `evaluateur` : `observateur-externe` pour un modèle, avec `modele` ; `evaluateur` pour une personne, avec `nom`.
- Les comptes se mesurent sur ce qui a été livré, code, tests et pull request, jamais dans la fiche, qui est une auto-évaluation : conventions respectées sur applicables, cas limites couverts sur identifiés, dépendances couvertes sur identifiées, chacun `n/d`, n au plus d.
- Q est la moyenne des parts définies des conventions et des cas limites ; R, la part des dépendances ; une part sans dénominateur n'est pas définie. Chacun garde la définition de la section 8 du point d'entrée, entre 0 et 1 (D7.INV-2).

L'évaluateur est indépendant : un modèle diffère de chaque modèle des traitants ; une personne n'en est pas, et n'a pas ratifié le plan (D9.INV-2). Pour un modèle, la consigne tient en peu de mots : « Lis le ticket, la demande et ce qui a été livré ; compte, sans lire la fiche, les conventions applicables et respectées, les cas limites identifiés et couverts, les dépendances identifiées et couvertes ; écris l'évaluation au format `orchestrateur.evaluation/1`, et rien d'autre. »

## 4. Le verdict

Le verdict se rend par indicateur, Q puis R, une fois toutes les paires du plan évaluées ; avant, `mesurer` ne dit que l'avancement, sans signe ni verdict : pas d'arrêt opportun (D9.INV-3).

- Pour chaque paire, le signe de la différence entre le ticket traité avec la méthode et celui traité sans ; les égalités sont écartées, et une paire où l'indicateur n'est pas défini d'un côté ne compte pas pour lui.
- Test du signe exact, unilatéral, au seuil de 5 % : l'effet est **observé** quand la méthode l'emporte dans au moins le nombre de paires du tableau ci-dessous, **contraire** quand c'est la base qui l'emporte ainsi, **non observé** sinon.
- Sous dix paires évaluées, l'indicateur est **indécidable**.
- T, C et A n'existent qu'avec une fiche, et l'indice V des fiches est une auto-évaluation : ils n'entrent pas dans le verdict.

| Paires non égales | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Victoires requises | 5 | 6 | 7 | 7 | 8 | 9 | 9 | 10 | 10 | 11 | 12 | 12 | 13 | 13 | 14 | 15 |

```
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs verifier [--campagne <nom>] --projet <dossier du projet>
node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs mesurer --campagne <nom> [--ecrire] [--json] --projet <dossier du projet>
```

`verifier` contrôle le plan, son sceau, chaque évaluation, son format, sa date et l'indépendance de son évaluateur, et le résultat s'il est écrit. `mesurer` rend l'avancement, puis le verdict ; avec `--ecrire`, une fois la campagne close, il écrit `resultat.md`, au format `orchestrateur.resultat/1` : le verdict, la méthode, les limites et les données, paire par paire. Le résultat se regénère à l'identique, et `verifier` refuse toute autre version. L'outil ne lit que la campagne, ne modifie ni fiche, ni ticket, ni évaluation, et ne commite rien (D9.INV-4).

## 5. Ce que le résultat change

- Une valeur ne s'annonce acquise que pour un indicateur qu'une campagne close observe, citée avec sa méthode, ses limites et ses données ; un indicateur non observé, contraire ou indécidable se dit tel, et toute autre valeur annoncée reste une hypothèse (D7.INV-1, scénario R9).
- Le résultat éclaire les promotions et les retraits du registre des concepts, que le développeur décide par une revue documentée (D6.INV-2) ; rien ne change de lui-même.
- Depuis 3.10.0, une campagne close, son résultat commité, s'exporte vers le socle d'observation, d'un bloc, ses évaluations puis ses verdicts, sans clé de ticket ni nom d'évaluateur (module `observation`, D12.INV-4) ; une campagne en cours ne laisse rien voir de ses signes. L'observatoire du dépôt en tire une proposition « valeur » par indicateur sans effet observé, que la ratification décide, et une campagne sur une version qui la porte en dit l'effet.

## 6. Limites

- La campagne se joue sur de vrais tickets, sur le poste : le dépôt prouve son protocole et son outil sur des campagnes d'épreuve.
- Le modèle d'un évaluateur se déclare sans se prouver, comme celui d'un examinateur de l'observatoire.
- Dix paires comparables demandent du temps ; un verdict vaut pour une campagne : la méthode à sa version, ces tickets, ces évaluateurs.

## 7. Recette

| Invariant | Tests |
|---|---|
| D9.INV-1 | `tests/campagne.test.mjs` : « D9 : un plan préenregistré, au format fermé, se ratifie avant toute évaluation et se scelle : un plan changé depuis, ou une campagne évaluée qui se ratifie de nouveau, est refusé » ; « D9 : l'outil ne lit que la campagne et n'écrit que la ratification du plan et le résultat ; ligne de commande et codes de sortie » |
| D9.INV-2 | `tests/campagne.test.mjs` : « D9 : une évaluation au format fermé, datée après la ratification, du ticket et de la condition de sa paire, par un évaluateur indépendant : ni un modèle qui a traité un ticket, ni une personne qui en a traité un ou a ratifié le plan » ; « D9 : un plan préenregistré, au format fermé, se ratifie avant toute évaluation et se scelle : un plan changé depuis, ou une campagne évaluée qui se ratifie de nouveau, est refusé » |
| D9.INV-3 | `tests/campagne.test.mjs` : « D9 : le verdict de chaque indicateur suit le test du signe exact, unilatéral, au seuil de 5 % : observé, contraire, non observé, et indécidable sous dix paires ; égalités et indicateurs non définis écartés » ; « D9 : aucun signe ni verdict avant que toutes les paires du plan soient évaluées ; le résultat s'écrit alors, se regénère à l'identique, et verifier refuse un résultat retouché » |
| D9.INV-4 | `tests/campagne.test.mjs` : « D9 : l'outil ne lit que la campagne et n'écrit que la ratification du plan et le résultat ; ligne de commande et codes de sortie » ; « D9 : aucun signe ni verdict avant que toutes les paires du plan soient évaluées ; le résultat s'écrit alors, se regénère à l'identique, et verifier refuse un résultat retouché » |
