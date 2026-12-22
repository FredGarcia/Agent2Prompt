# J2h : le correctif du générateur, l'arbre d'avant 1.9.0 — plan

> **Statut** : ratifié : H1 (a), l'option (b) d'abord choisie puis écartée par EV2 (sûreté) le 2026-12-16 ; H2 (b), contre la recommandation ; H3 (a). Réalisé, pull request n° 153, fusionnée le 2026-12-20 à 1 h 40 (`d2486d3`) ; consignation, pull request n° 154, fusionnée à 1 h 50 (`ee92185`).
> **Comptes lus avant le plan** (commit `951c62d`) : 106 pull requests, délai médian 33 min, maximum 41,1 h ; 22 reprises, 31 commits de plus ; 304 points hors plan, médiane 8, lus sur 39 des 42 lignes ; 43 consignations, délai médian 2,2 h, maximum 76,0 h ; en attente : n° 151 ; 7 commits refusés sur 155 contrôlés, dans 4 des 147 pull requests relevées ; fusion malgré un refus : n° 14 ; au-delà du plafond : aucune ; correctifs de références : 1

## 1. L'écart

Le générateur 1.9.2 promet, à trois endroits, ce que l'épreuve de J2g a démenti :

- son point d'entrée, `SKILL.md` ;
- son module `depot-tickets`, section 5 ;
- le nom et le scénario de son test D12, dans `tests/depot-tickets.test.mjs`.

**Ce qu'ils disent.** Un arbre installé avant 1.9.0 dans un dépôt de l'application s'installerait dans le dépôt de tickets, depuis la copie de ses transmissions, puis se retirerait du dépôt de l'application.

**Ce qu'a montré l'épreuve**, sur un arbre produit par 1.1.1 et sur un autre produit par 1.8.3 :

- l'installateur de l'arbre refuse ses copies, qui ne sont plus celles du générateur : « copie altérée », « source introuvable » ;
- `--forcer` n'y change rien ;
- seul le retrait sans archive fonctionne.

**Pourquoi le test passe quand même.** Il simule l'arbre « d'avant 1.9.0 » avec les transmissions courantes, dont les copies sont celles du générateur.

Aucun invariant ne porte cette promesse : D12.INV-1 à D12.INV-4 parlent des gardes et du kit dev. Le mode d'emploi du générateur et celui de la mise à jour disent déjà le vrai (PR n° 151).

## 2. Ce que livrerait J2h

- **generateur-skill-ticket 1.9.3**, un correctif (EV7) :
  - le point d'entrée et le module `depot-tickets`, § 5, disent qu'un arbre produit avant 1.9.0 ne se réinstalle pas ;
  - il se retire du dépôt de l'application sans archive, et un ticket encore ouvert se génère à nouveau, depuis ses tickets repris ;
  - le test D12 rejoue le vrai cas, selon H2 ;
  - son entrée au journal, l'archive de 1.9.2, et les exemples régénérés, comme à chaque version du générateur.
- **La cascade (EV38)** : `scenario-playwright` 1.8.3, un correctif de références, selon H3.
- **README, modes d'emploi, glossaire et transmissions** à jour ; la ligne « Cascade » au CHANGELOG ; les points hors plan déclarés (EV37).

## 3. Questions à ratifier

**H1. Que corriger ?**
- (a) **Recommandé.** Le texte, au plus juste. Un arbre d'avant 1.9.0 se retire et se régénère ; l'installateur de l'arbre ne change pas. Ses vieux outils n'ont pas la garde du dépôt de tickets : les remettre en service serait la contourner.
- (b) L'installateur de l'arbre. Il accepterait un arbre d'une version antérieure, ses copies vérifiées par leur propre table plutôt que contre les sources du générateur. Ce serait une version mineure, 1.10.0, et ces arbres tourneraient sans la garde D12.

**H2. Comment le test rejoue-t-il le vrai cas ?**
- (a) **Recommandé.** Un arbre dont une copie d'outil diffère de la source du générateur, mais reste cohérent avec sa propre table d'intégrité. Le test vérifie qu'il est refusé à l'installation, avec et sans `--forcer`, puis qu'il se retire sans archive, sans rien écrire dans le dépôt de l'application.
- (b) La transmission réelle d'un arbre de 1.8.3, tirée de l'historique, versionnée comme donnée d'épreuve dans `tests/`.

**H3. La cascade de `scenario-playwright` ?**
- (a) **Recommandé.** Dans la même pull request : 1.8.3, un correctif de références, avec sa ligne « Cascade » (EV38).
- (b) Dans une pull request à part, après la fusion du générateur.

## 4. Vérifications prévues

- La recette du générateur, et celle de `scenario-playwright`.
- La recette transverse.
- Le vérificateur avec `--base`, qui certifie le correctif de références.
- Un clone en CRLF.
- L'absence de nom interdit.

## 5. Réalisation

**H1 (b) écarté.** Installer un arbre d'avant 1.9.0 ferait tourner des outils sans la garde du dépôt de tickets (D12.INV-3), et, avant 1.8.0, sans celle de l'acceptable (D10.INV-1). EV2 (sûreté) interdit d'affaiblir un invariant, et une règle de sûreté ne se relâche jamais (EVOLUTION.md, § 10.7). Le 16 décembre, le choix est revenu à (a), en gardant H2 (b).

Pull request n° 153, un commit (`b79f050`), branche `spec/j2h-generateur`.

- **generateur-skill-ticket 1.9.3** : le point d'entrée et le module `depot-tickets`, § 5, corrigés ; le test D12 sur les vraies transmissions de 1.8.3, dans `tests/arbre-1.8.3/transmissions/` ; les exemples et les kits du projet résolu régénérés.
- **scenario-playwright 1.8.3** : correctif de références, 39 empreintes recalculées.
- **Vérifications** :
  - générateur : 411 tests et 1 sauté ;
  - outils : 60 ;
  - recette transverse : 10 sur 10 ;
  - vérificateur avec `--base` : 3 points hors plan, 313 lignes relisibles, la cascade certifiée ;
  - clone en CRLF : vert.

**Hors plan, à ratifier par la fusion (trois)** :

1. Le test D12 se fait en deux temps : le refus sur les vraies transmissions de 1.8.3, le retrait sur une installation de l'arbre courant.
2. La donnée d'épreuve est rangée sous un dossier `transmissions/`, hors des lignes relisibles.
3. Le module dit pourquoi l'arbre ne se réinstalle pas, et qu'un ticket clos n'a besoin de rien d'autre.
