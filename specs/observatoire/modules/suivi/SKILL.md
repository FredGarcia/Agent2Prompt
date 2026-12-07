---
name: suivi
description: Suivi des propositions de l'observatoire (statut de chaque proposition du dépôt ; pour une ratifiée, part de son motif dans les enveloppes du système avant et après la version qui la porte : effet observé, non observé, ou indécidable sous vingt enveloppes ; pour une proposition « valeur », le premier verdict décisif d'une campagne close sur une version qui la porte ; pour une proposition « signal », son signal dans les décisions d'Agent2Dev avant et après la version qui la porte). À lire pour lire l'effet d'une proposition ratifiée.
dimensions: [D5]
status: active
---

# Module `suivi` (D5)

Une proposition ratifiée entre dans une version, qui descend vers les projets par sa transmission ; les instances qui l'appliquent exportent ensuite des enveloppes à cette version. Le suivi ferme la boucle : il regarde si le motif que la proposition traitait recule dans ces enveloppes. C'est la preuve que la règle 3 d'`EVOLUTION.md`, section 10.5, demande à une boucle du troisième ordre.

## 1. Mesure

- Pour une proposition ratifiée en version V du système S : les enveloppes de S, toutes instances confondues, se partagent entre les versions antérieures à V et les versions V et suivantes.
- De chaque côté, la part du motif est le nombre de signaux de ce motif, à la profondeur de la proposition, rapporté au nombre d'enveloppes de S (module `confrontation`, pour les signaux). Pour une proposition par invariant, S est la spécification qui le définit, et le motif, celui de ses écarts et de ses dérogations qui citent l'invariant, hors réponse à un refus (module `systemes`) ; pour une proposition par faux refus, S est la spécification qui définit la règle, et le motif, celui des faux refus qui la citent (module `acceptable`) ; si S n'exporte pas, comme le socle de l'acceptable, l'effet reste indécidable.
- L'effet est observé si la part recule après V, non observé sinon ; il ne se déclare qu'avec au moins vingt enveloppes de S de part et d'autre, sinon il est indécidable (D5.INV-1).
- Pour une proposition « valeur » (module `campagnes`), l'effet ne se lit pas dans la part d'un motif : c'est le premier verdict décisif, au moins dix paires évaluées, de son indicateur, d'une campagne close sur une version de la méthode égale ou postérieure à V, dans l'ordre des dates des verdicts, puis des instances. Observé s'il l'est ; non observé s'il est non observé ou contraire ; indécidable tant qu'aucun verdict ne l'est, un verdict indécidable ne disant rien (D5.INV-2). `suivre` cite ce verdict, par sa référence tronquée, ses paires et la version évaluée.
- Pour une proposition « signal » (module `signaux`), ratifiée en version V d'Agent2Dev, l'effet se lit dans son signal, recalculé sur les décisions d'Agent2Dev de toutes les instances, prises aux versions antérieures à V, puis à V et après : observé s'il repasse sous son seuil après V, non observé s'il l'atteint encore ; il ne se déclare qu'avec au moins vingt décisions que le signal retient de part et d'autre, sinon il est indécidable (D5.INV-3). `suivre` écrit les décisions de chaque côté, et les amendées ou refusées, ou le délai médian.
- Une proposition ouverte ou refusée n'a pas d'effet à mesurer : `suivre` dit son statut.

Un effet non observé n'invalide pas la ratification : il la rouvre à la conversation, avec ses nombres, dans une proposition nouvelle si le motif persiste.

## 2. Recette

| Invariant | Tests |
|---|---|
| D5.INV-1 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition ratifiée se mesure avant et après sa version : observé, non observé, ou indécidable sous vingt enveloppes » ; « D6 : un candidat par invariant se propose à la spécification qui le définit, avec les systèmes qui l'ont relevé, et ses références nomment le système de chaque enveloppe » ; « D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d'une seule instance ne font que se compter » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D5.INV-2 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition valeur ratifiée est le premier verdict décisif d'une campagne close sur une version qui la porte ; indécidable avant » |
| D5.INV-3 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition par signal ratifiée se lit dans les décisions d'Agent2Dev avant et après la version qui la porte : observé sous le seuil, non observé au-delà, indécidable sous vingt décisions de part et d'autre » |
