# J2i : le pas à pas de la mise en service, au dépôt — plan

> **Statut** : ratifié le 2026-12-22, K1 (a), K2 (a) ; réalisé, pull request n° 155, fusionnée le 2026-12-22 à 11 h 55 (`500b78d`) ; consignation, pull request n° 156, ouverte.
> **Comptes lus avant le plan** (commit `ee92185`) : 107 pull requests, délai médian 34 min, maximum 83,6 h ; 22 reprises, 31 commits de plus ; 314 points hors plan, médiane 8, lus sur 41 des 44 lignes ; 45 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : aucune ; 7 commits refusés sur 159 contrôlés, dans 4 des 151 pull requests relevées ; fusion malgré un refus : n° 14 ; au-delà du plafond : aucune ; correctifs de références : 2

## 1. Objet

Tu demandes d'ajouter au dépôt `J2b-mise-en-service-pas-a-pas.md`. Ce pas à pas mène, sur le poste, jusqu'à la ligne « Instances lues ». Aujourd'hui, il ne vit que dans cette conversation : un `git pull` ne l'amène pas sur ton poste.

Il chevauche deux modes d'emploi du dépôt :

- ses étapes 0 à 2 recoupent `docs/installation/mode-emploi.md` : le clone, le dépôt de tickets, la reprise ;
- ses étapes 3 à 6 recoupent `docs/observatoire/mode-emploi.md`, section 3 : l'export, l'inscription, le relevé et la ligne.

Il te tutoie, et sa dernière étape s'adresse à moi : « M'envoyer la ligne ».

## 2. Ce que livrerait J2i

- Le fichier au dépôt, selon K1 et K2.
- Des renvois depuis le README, depuis le mode d'emploi de la mise à jour (son étape 9, « Ensuite ») et depuis celui de l'observatoire.
- La section du CHANGELOG (EV37). Aucune spécification ne change.

## 3. Questions à ratifier

**K1. Où va le fichier ?**
- (a) **Recommandé.** Un mode d'emploi à part : `docs/mise-en-service/mode-emploi.md`.
- (b) Une étape 10 du mode d'emploi de la mise à jour, `docs/installation/mode-emploi.md`, à sa suite.
- (c) À côté du mode d'emploi de l'observatoire : `docs/observatoire/mise-en-service.md`.

**K2. Sous quelle forme ?**
- (a) **Recommandé.** Aux usages des modes d'emploi du dépôt :
  - le vouvoiement ;
  - une dernière étape « Citer la ligne » : au CHANGELOG, par une pull request, sans la retoucher ;
  - les étapes 0 à 2 en renvoi au mode d'emploi de la mise à jour, pour ne pas dupliquer ;
  - les commandes et le dépannage gardés.
- (b) Tel quel, mot pour mot, en tutoyant, la dernière étape comprise.

## 4. Vérifications prévues

- Chaque commande confrontée aux outils de `main`.
- Le vérificateur, avec `--base`.
- L'absence de nom interdit.

## 5. Réalisation

Pull request n° 155, un commit (`b6476a4`), branche `docs/mise-en-service`.

- `docs/mise-en-service/mode-emploi.md`, en quatre étapes : exporter, inscrire, lire l'état, citer la ligne. Une section « Avant de commencer » renvoie au mode d'emploi de la mise à jour ; une table de dépannage clôt le pas à pas.
- Renvois depuis le README, le mode d'emploi de la mise à jour (étape 9) et celui de l'observatoire (section 3.1).
- Vérificateur avec `--base` : 1 point hors plan, 84 lignes relisibles.

**Hors plan, à ratifier par la fusion (un)** : deux ajouts tirés du mode d'emploi de l'observatoire, ce qu'exporte la commande du binôme et la ligne de dépannage du refus d'une ligne retouchée.
