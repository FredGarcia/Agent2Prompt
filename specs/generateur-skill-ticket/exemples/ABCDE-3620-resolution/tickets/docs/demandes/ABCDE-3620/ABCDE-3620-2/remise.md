# Remise de ABCDE-3620-2 : lignes et date-heure du résumé tenues à jour, annoncées sans déplacer le focus

- **Sous-ticket** : ABCDE-3620-2, feuille de ABCDE-3620 ; méso-contrat M03 ; ratifié le 2026-11-05, après la clôture de ABCDE-3620-1.2.
- **Branche** : feature/ABCDE-3620-commande-resume-temps-reel, au dépôt de l'application front.

## Modifications par slot

| Slot | Commit | Scénario | Fichiers |
|---|---|---|---|
| É5 | `82fa1e3` | S05 | lignes-commande.store.ts, lignes-commande.component.ts, lignes-commande.component.html, lignes-commande.temps-reel.spec.ts |
| É5 | `626e3b9` | S06 | lignes-commande.annonce.spec.ts |
| É2 | `1e085ce` | S07 | lignes-commande.reprise.spec.ts |

## Dossier de preuves

| Critère | Critère d'acceptation | Scénario | Test | Résultat |
|---|---|---|---|---|
| ABCDE-3620-2:C1 | ABCDE-3620-CA05 | S05, S07 | `lignes-commande.temps-reel.spec.ts` › ABCDE-3620-S05, `lignes-commande.reprise.spec.ts` › ABCDE-3620-S07 | verts |
| ABCDE-3620-2:C2 | ABCDE-3620-CA05 | S06 | `lignes-commande.annonce.spec.ts` › ABCDE-3620-S06 | vert |

Gates : `ng lint`, `ng test` sans navigateur interactif et `ng build` passent.

## Revue et qualité

- Relecteur, angular 1.0.1 en mode revue : aucun constat bloquant ; région `aria-live` polie et focus conservé conformes.
- Agent qualité, sonarqube 1.1.0, examen local : moteurs SonarLint et relecture par les règles ; aucun constat sur le diff.

## Écarts, boucle et capitalisation

- Écarts : aucun. Pas d'image de l'objectif pour ce ticket.
- Boucle de second ordre : aucune observation qui appelle une rétroaction.
- Capitalisation : l'ordre abonnement, instantané, événements suffit à la reprise après une coupure.

## Contributions aux kits

- Commits, au dépôt de l'application front :
- `82fa1e3259c0ba6e8a4d6c8ea76338a5f68c156a` : ABCDE-3620 S05 : [É5-UI] feat(angular): lignes et date-heure tenues à jour par le canal des lignes
- `626e3b9216e51e1ba7c5d6cb2d27ee1f03686828` : ABCDE-3620 S06 : [É5-UI] test(angular): annonce polie des mises à jour, sans déplacer le focus
- `1e085cea1d84914668f376d64cfad792a6f57561` : ABCDE-3620 S07 : [É2-UI] test(angular): reprise par l'instantané et son ETag après une coupure
- Tests : `front/src/app/commande/lignes-commande.temps-reel.spec.ts` (ABCDE-3620-S05) ; `front/src/app/commande/lignes-commande.annonce.spec.ts` (ABCDE-3620-S06) ; `front/src/app/commande/lignes-commande.reprise.spec.ts` (ABCDE-3620-S07).
- Images de l'objectif : aucune pour S05, S06 et S07 ; leurs captures se prennent sur la démo, après l'application du kit démo.
- Démonstration : données `docs/demandes/ABCDE-3620/ABCDE-3620-2/demo/donnees.sql` ; commande de lancement du front, `npm --prefix front start`.
