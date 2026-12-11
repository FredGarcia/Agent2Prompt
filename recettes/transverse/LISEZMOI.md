# Recette transverse du dépôt de tickets

Cette recette fait travailler ensemble, sur un même dépôt de tickets, les systèmes qui suivent la règle « Il ne doit pas y avoir d'ajout au dépôt du client ». Elle n'appartient à aucune spécification, n'a pas de version, et aucun système ne dépend d'elle (jalon J2d).

## Ce qu'elle enchaîne

Elle part d'un poste d'épreuve : une application en deux dépôts, le back et le front, chacun avec sa forge. Ce sont ceux du projet résolu du générateur, ABCDE-3620, à leur commit de base.

1. **Création du dépôt de tickets.** L'orchestrateur le crée à côté d'eux, avec `depot-tickets.mjs creer`, puis le vérifie.
2. **Installation de l'arbre.** Le générateur produit l'arbre hors des dépôts de l'application et l'installe dans le dépôt de tickets. Une sortie dans le back est refusée.
3. **Clôture du générateur.** Chaque commit du ticket va à son dépôt. La clôture se rejoue : un kit dev par dépôt de l'application, et le kit démo, à l'octet près ceux du projet résolu.
4. **Démo, sans navigateur.** La démo de scenario-playwright se prépare depuis le dépôt de tickets : `preparer`, `comparer`, et `decrire`, qui refuse un scénario sans image de l'objectif.
5. **Relevé de la démo.** La démo se relève au champ, puis le kit démo se défait. Les outils du skill racine installé concluent à la remise `agent2test.remise/2` conforme.
6. **Pilote Sonar, en recette simulée.** Le pilote de sonarqube travaille dans le dépôt de tickets, avec `--travail`, contre un faux SonarQube local.
7. **Kit de l'orchestrateur.** L'orchestrateur remet son propre kit dev, sur un autre ticket du back. Les branches des tickets rejoignent celle de l'intégration du dépôt de tickets.
8. **Exports.** L'orchestrateur, le générateur et le binôme exportent dans le dépôt de tickets, sous un seul sel, en une seule instance.
9. **Inscription.** L'observatoire inscrit le dépôt de tickets, et refuse un dépôt de l'application. Sa ligne « Instances lues » compte les quatre systèmes.
10. **Bilan.** Les dépôts de l'application n'ont reçu que le livrable.

À chaque étape, la recette vérifie les dépôts de l'application :

- leurs branches et leurs commits sont ceux attendus ;
- leur historique ne contient aucun fichier des systèmes ;
- leur état est propre ;
- rien n'est poussé à leur forge ;
- le dépôt de tickets n'a aucun dépôt distant.

## La lancer

Depuis le clone, avec Node 22 ou plus récent et Git :

```text
node recettes/transverse/preparer.mjs <dossier>
RECETTE_SCENARIO_PLAYWRIGHT=<dossier>/scenario-playwright RECETTE_SONARQUBE=<dossier>/sonarqube node --test recettes/transverse/transverse.test.mjs
```

`preparer.mjs` matérialise scenario-playwright et sonarqube depuis leurs transmissions courantes, comme l'IA du développeur, puis en tire les fichiers exécutables. Il installe aussi `playwright-core` par `npm ci`, sans navigateur : c'est le seul accès au réseau. Sans ces deux variables, les étapes 4 et 6 sont sautées. Le workflow `recette-transverse.yml` refuse tout saut.

## Limites

- **Le binôme n'a pas de code dans ce dépôt.** Sa remise `/2` se contrôle au contrat d'Agent2Test, par le contrôle des kits du générateur. Son export lit des sources d'épreuve aux formats d'Agent2Dev et d'Agent2Test.
- **La démo n'est pas jouée.** `jouer` demande un navigateur et l'application en marche : la recette reprend la comparaison du projet résolu, telle qu'une campagne la laisse. Cette comparaison n'a aucune image de l'objectif, si bien que `decrire` ne s'y éprouve que par son refus.
- **SonarQube est simulé** : le faux serveur ne rend que les profils et les règles du projet.
