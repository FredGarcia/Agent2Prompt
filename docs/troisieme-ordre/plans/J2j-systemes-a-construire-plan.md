# J2j : « système à construire, non installable », dans le mode d'emploi de la mise à jour — plan

> **Statut** : ratifié le 2026-12-22, par le choix « Le préciser (Recommandé) » ; réalisé, pull request n° 157, fusionnée le 2026-12-22 à 16 h 22 (`128b39c`) ; consignée par la pull request suivante, avec les documents.
> **Comptes lus avant le plan** (commit `500b78d`) : 108 pull requests, délai médian 33 min, maximum 83,6 h ; 22 reprises, 31 commits de plus ; 314 points hors plan, médiane 8, lus sur 41 des 44 lignes ; 45 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 155 ; 7 commits refusés sur 159 contrôlés, dans 4 des 151 pull requests relevées ; fusion malgré un refus : n° 14 ; au-delà du plafond : aucune ; correctifs de références : 2

## 1. Le constat du poste

Pendant la mise à jour, les installateurs disent d'Agent2Dev et d'Agent2Test « système à construire, non installable ». C'est attendu : ces systèmes ne s'installent pas dans Gemini CLI. Chacun se construit dans son propre projet, et se met à jour par la section 11 du mode d'emploi.

L'étape 1 de ce mode d'emploi, où paraît ce libellé, ne le dit pas.

## 2. Ce que livre J2j

- **Une phrase à l'étape 1** de `docs/installation/mode-emploi.md`, qui renvoie à la section 11.
- **Une ligne de dépannage**, pour le libellé de `--liste` et pour le refus que donne une installation demandée.
- La section du CHANGELOG (EV37). Aucune spécification ne change.

## 3. Réalisation

Pull request n° 157 : la phrase à l'étape 1, la ligne de dépannage, la section du CHANGELOG ; 11 lignes relisibles.

**Hors plan, à ratifier par la fusion (un)** : `tension-dashboard-gitlab-agent`, que les listes marquent du même libellé, est nommé avec le binôme.
