---
name: signaux
description: Confrontation des signaux du deuxième couplage (D10) : décisions d'Agent2Dev aux points de validation et délais de décision, reconnus à la présentation qu'elles visent ; comptés par système et par point, retenues, amendées, refusées, en attente, délais médian et maximal lus dans la mesure de chaque décision, avec leurs instances ; au-delà de son seuil, sur vingt décisions d'une instance, un signal fait un candidat « signal », à Agent2Dev ; aucun retour, aucune récurrence, aucun classement de personnes. À lire pour lire les signaux que rend confronter, et les propositions qu'ils font.
dimensions: [D10]
status: active
---

# Module `signaux` (D10)

Le deuxième couplage du troisième ordre relie la description à la pratique : le dépôt observe ce que ses spécifications font aux personnes qui s'en servent (`EVOLUTION.md`, section 10.3). Son catalogue nomme, pour chaque clause de second ordre qui décrit un effet sur des personnes, le signal qui l'observe (`EVOLUTION.md`, section 10.6). Deux de ces signaux sortent de leur instance depuis la version 1.4.0, par l'export du binôme (module `export-binome` ; socle d'observation, section 6.7) : les décisions d'Agent2Dev au point V2, qui observent la clause d'agent-tdd-jira, ses critères et ses scénarios devenus la définition de « terminé », et les délais de décision avec les décisions en attente, qui observent celle d'agents-paralleles-gitlab, la charge de validation du développeur. Ce module dit ce que l'observatoire en fait : des comptes.

## 1. Enveloppes des points

- Une présentation est une observation de nature `presente`, de motif `point-` suivi du point, `point-v0` à `point-v5`, au nom d'Agent2Dev.
- Une décision est une décision de même motif, qui vise sa présentation dans le journal de son système, avec la valeur `retenue`, `amendee` ou `refusee` ; sa nature est la valeur prise au point, `valider`, `corriger` ou une autre ; son champ `mesure`, `delai-decision`, porte le délai en secondes, calculé à la source.
- Sans profondeur ni invariant, et de cible `instance`, une enveloppe de point ne fait ni retour, ni récurrence (module `confrontation`), ni écart (module `systemes`), ni refus (module `acceptable`) ; une décision retenue vise une présentation, pas une proposition : elle ne fait remonter aucun retour (D10.INV-1).

## 2. Comptes

Pour chaque système et chaque point, `confronter` rend, dans sa rubrique `signaux` :

| Compte | Ce qu'il compte |
|---|---|
| `presentes` | les présentations du point |
| `retenues`, `amendees`, `refusees` | les décisions, selon leur valeur sur la présentation |
| `enAttente` | les présentations qu'aucune décision ne vise encore |
| `delaiMedian`, `delaiMax` | les délais médian et maximal des décisions, en secondes, lus dans leur mesure ; `null` sans décision |
| `instances` | le nombre d'instances où le point a paru |

Le délai se lit dans la mesure de la décision, jamais dans les dates des enveloppes, que l'export peut avancer pour garder un journal dans l'ordre du temps (D10.INV-1). La ligne de commande l'écrit en secondes, en minutes ou en heures.

## 3. Lecture et limites

- Un signal se lit avec un autre, comme le dit le catalogue : les décisions amendées ou refusées au point V2 avec les présentations de V2 ; le délai de décision avec les présentations en attente et les demandes menées de front.
- Un signal ne classe jamais des personnes : le sujet d'une décision est un rôle, `developpeur`, et les comptes vont par système et par point, jamais par personne.
- Un signal ne cite aucune règle, et ne fait ni retour, ni récurrence : il ne propose qu'au-delà de son seuil (section 4).

## 4. Candidats et propositions « signal »

Depuis la version 1.13.0, chacun des deux signaux propose au-delà de son seuil (plan du jalon J4d ; D10.INV-2) :

| Signal | Décisions retenues | Seuil | Motif | Clause du catalogue |
|---|---|---|---|---|
| le point V2 | celles du point V2 | la moitié au moins amendées ou refusées | `signal-point-v2` | `agent-tdd-jira` |
| le délai de décision | celles qui portent un délai, tous points confondus | un délai médian d'au moins 24 heures | `signal-delai-decision` | `agents-paralleles-gitlab` |

- Dans une instance, au moins vingt décisions d'Agent2Dev que le signal retient, et son seuil atteint, font un candidat de la sorte `signal`, à `agent2dev`, dès une instance, sans profondeur ni invariant. Ses références sont ces décisions ; ses versions, celles d'Agent2Dev qui les ont prises ; ses mesures, par instance : les décisions, et les amendées ou refusées, ou le délai médian.
- La proposition s'écrit `AAAA-MM-JJ-agent2dev-signal-point-v2.md` ou `AAAA-MM-JJ-agent2dev-signal-delai-decision.md` (module `propositions`). Son corps nomme la clause que le signal observe, ce avec quoi il se lit, et les mesures de chaque instance ; il rappelle qu'un seuil est une convention ratifiée, qu'un signal au-delà ne dit pas que la méthode est en faute, et que, d'une seule instance, il dit la pratique d'un seul poste.
- Elle va à Agent2Dev, qui présente aux points : le changement peut toucher la clause du catalogue, que la pratique n'atteint que par une version d'Agent2Dev qui l'épingle, ou la présentation au point. C'est donc dans les décisions d'Agent2Dev que le suivi en lit l'effet (module `suivi`, D5.INV-3).
- Ouverte ou ratifiée, elle ne se répète pas ; refusée, elle ne revient qu'avec une instance nouvelle, absente de ses références (D4.INV-2).
- Les présentations en attente ne font pas de seuil : une présentation récente attend sans être en retard. Le corps les fait lire avec le délai, comme les demandes menées de front, que l'export ne porte pas.

## 5. Recette

| Invariant | Tests |
|---|---|
| D10.INV-1 | `tests/observatoire.test.mjs` : « D10 : les décisions aux points de validation se comptent par système et par point, retenues, amendées, refusées, en attente, avec leurs délais médian et maximal et leurs instances ; aucun candidat » ; `tests/export-binome.test.mjs` : « D7 : la rubrique points d'Agent2Dev devient des enveloppes : la présentation, puis sa décision, qui la vise avec sa valeur et porte le délai de décision calculé à la source, juste même quand la date est avancée ; rien en clair » |
| D10.INV-2 | `tests/observatoire.test.mjs` : « D10 : un signal au-delà de son seuil, sur vingt décisions d'une instance, fait un candidat signal à agent2dev, dès une instance : au point V2, la moitié au moins amendées ou refusées ; un délai médian d'au moins 24 heures ; en deçà, des comptes » |
