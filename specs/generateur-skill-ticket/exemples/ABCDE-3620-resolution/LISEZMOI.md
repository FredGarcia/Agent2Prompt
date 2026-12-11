# Projet d'exemple : gestion des commandes, en trois dépôts

Application réduite, résolue par l'arbre de skills de ticket ABCDE-3620 du prototype « skill de ticket » (lot 4), dans la disposition du dépôt de tickets (orchestrateur C7E 3.12, D14 ; générateur de skills de ticket 1.9.0, D12) : trois dépôts côte à côte.

- `tickets/` : le dépôt de tickets de l'application, où Gemini CLI se lance. Il nomme ses dépôts de l'application dans `docs/c7e/depots.json` et porte, dans `docs/demandes/ABCDE-3620/`, les documents de la clé rédigés selon agent-tdd-jira, la remise de chaque nœud de l'arbre, le champ d'observation et la vue, les kits dev, test et démo et la remise à Agent2Test, tels que le skill racine les assemble à la clôture.
- `back/` et `front/` : les dépôts de l'application, qui ne reçoivent que le livrable du ticket, son code et ses tests, sur sa branche.

Les fichiers de code et de test sont réduits à ce qu'il faut pour les contrôles : chaque fichier entre une seule fois dans l'historique, à son état final. L'historique illustre le format des commits de l'arbre, pas le déroulé du cycle TDD. Les tests du générateur reconstruisent les trois dépôts dans un dossier temporaire, aux dates fixées par `tests/fixtures/historique-ABCDE-3620.json`, et y retrouvent les commits du kit dev et les kits dev au contrat, un par dépôt de l'application : `dev-001-back` et `dev-002-front`.
