# Épingler les invariants cités : une proposition en attente

> Préparée au jalon J6h, le 13 décembre 2026 : l'option 6 du comparatif de P3, la cascade des références, dans l'analyse du dépôt du 12 décembre 2026. Elle relâche `EV21` : elle ne se soumet qu'avec ses preuves (`EVOLUTION.md`, EV33) et l'avis d'un examinateur indépendant (EV34). Tant qu'elle attend, rien ne change.

## 1. Le problème

Quand un skill référencé change de version, ceux qui le citent montent leur référence et se republient (`EV21`) : c'est la cascade. Du 23 novembre au 13 décembre 2026, 27 des 118 versions publiées n'ont changé, dans leur transmission, que des numéros de version et des empreintes. Elles pèsent 19,3 Mo sur les 60 Mo de `transmissions/`, que `EV18`, de sûreté, garde pour toujours.

| Skill référencé | Cascades qu'il a déclenchées |
|---|---|
| agent2test | 20 |
| agent-tdd-jira | 16 |
| orchestrateur-c7e | 6 |
| generateur-skill-ticket | 5 |
| socle-acceptable | 3 |
| sonarqube | 2 |
| socle-observation, java, analyse-projet | 1 chacun |

Une cascade peut avoir plusieurs déclencheurs. Depuis J6h, une cascade se dit et se certifie (`EV38`) : elle se voit, et ne demande plus de relecture, mais elle a toujours lieu.

## 2. Ce que la proposition changerait

`EV21` aujourd'hui :

> Une référence (`references`) cite un skill dont on reprend les règles, à une version donnée. Si le skill référencé change de version, le skill qui le cite doit être revu et sa référence mise à jour.

`EV21` proposée :

> Une référence (`references`) cite un skill dont on reprend les règles, à la version où elle a été revue, avec l'empreinte du texte de chaque invariant qu'on en cite (EV22). Si l'un d'eux change ou disparaît, le skill qui le cite est revu et sa référence mise à jour ; tant qu'ils restent les mêmes, la référence vaut pour les versions suivantes du skill référencé. Une référence qui ne cite aucun invariant suit sa version exacte.

Les fichiers partagés, les socles épinglés (`EV20`), ne changent pas : ils restent épinglés à leur version exacte.

## 3. Le mécanisme

- Le manifeste porte, pour chaque référence, les invariants cités et leurs empreintes : `{ "name": "agent2test", "version": "1.7.2", "invariants": { "D4.INV-2": "<sha256 de son texte>" } }`.
- `tools/verifier.mjs` recalcule ces empreintes dans le point d'entrée courant du skill référencé : égales, la référence vaut, même si sa version a monté ; différentes ou absentes, il demande la revue, une version du skill qui cite.
- Il contrôle aussi que les invariants cités dans le texte du skill, préfixés selon `EV22`, sont exactement ceux que le manifeste épingle : rien de cité n'échappe à l'empreinte.
- La transmission dit la version revue et la règle : le skill vaut avec cette version du skill référencé, ou une plus récente dont les invariants cités n'ont pas changé.

## 4. Ce qu'elle éviterait

Rejouée sur les 27 cascades du 23 novembre au 13 décembre :

| Règle | Cascades évitées |
|---|---|
| `EV21` actuelle | aucune |
| épinglage à la version mineure, l'option 5 | 12 |
| épinglage des invariants cités, cette proposition | 24 |

Seules trois cascades ont vu changer un invariant cité : `socle-observation:SO4.INV-1`, `socle-acceptable:SA6.INV-2` et `generateur-skill-ticket:D4.INV-2`. Elles auraient eu lieu de même.

## 5. Ses risques

- Un skill référencé peut changer hors de ses invariants cités, dans sa prose, ses outils ou ses formats, sans que le skill qui le cite soit revu. La référence ne couvre que ce qui est cité ; les formats échangés ont leur propre version, dans leur nom (`agent2test.remise/2`), qu'un skill cite comme un invariant.
- Une IA qui reçoit le skill qui cite peut avoir une version plus récente du skill référencé : la transmission doit lui dire que c'est attendu.
- Une référence sans invariant cité, comme l'épinglage des skills que le générateur installe à côté de ses arbres, reste à sa version exacte : elle cascade comme aujourd'hui.

## 6. Ce qu'il faut pour la soumettre

1. **Des preuves** (`EV33`) : une proposition de l'observatoire d'au moins deux instances, ou un incident. Aucune instance n'existe encore ; le coût d'une cascade n'est pas un incident. Les preuves viendront des instances réelles, celles que visait P1.
2. **Un examen indépendant** (`EV34`) : l'avis d'un observateur sur un autre modèle que celui qui a préparé le changement, qui n'y a pas pris part, au format `observatoire.examen/1`, dans `observatoire/examens/` ; le journal de la version qui relâche le cite.
3. **Une version d'`EVOLUTION.md`** par sa révision (section 10.7) : `EV21` reformulée, un relâchement, avec ses « Preuves : », son examen, et sa « Migration : ». `EV21` n'est pas une règle de sûreté : `EV35` permet de la relâcher.
4. **La migration** : chaque skill qui cite calcule une fois les empreintes de ses invariants cités, dans une version à lui ; c'est la dernière cascade d'ensemble.
