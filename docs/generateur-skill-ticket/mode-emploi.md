# Mode d'emploi : le générateur de skills de ticket

Ce mode d'emploi fait résoudre un ticket par un arbre de skills de ticket, avec le générateur [`generateur-skill-ticket`](../../specs/generateur-skill-ticket/SKILL.md) 1.9.3. Le ticket est qualifié et décomposé avec l'IA du développeur ; les outils du générateur, lancés depuis un clone d'Agent2Prompt, vérifient l'arbre, assemblent un skill par nœud depuis le référentiel des méso-contrats de l'orchestrateur C7E, l'installent et le lancent dans Gemini CLI. Ensuite, chaque nœud se résout dans sa propre session, par son skill et ses agents, et chaque niveau voit le ticket augmenté des observations des autres. L'orchestrateur n'est pas modifié : le skill de ticket tient lieu de fiche de transformation. L'arbre applique l'acceptable du projet avant chaque action à effet extérieur, et sa racine remet des kits dev et démo que vous seul validez et déclarez appliqués. Ce que les skills et le générateur observent s'exporte enfin, minimisé, vers le socle d'observation du dépôt. Depuis 1.9.0, tout ce qu'écrivent les outils et les skills de ticket va au dépôt de tickets de l'application, que l'orchestrateur C7E crée à côté de ses dépôts : le back et le front ne reçoivent que le livrable de chaque ticket.

```mermaid
flowchart LR
  Q["Qualifier et décomposer<br/>avec l'IA"] --> V["arbre.mjs<br/>verifier, plan"]
  V --> G["generer.mjs<br/>un skill par nœud"]
  G --> I["installer-arbre.mjs<br/>installer, lancer"]
  I --> R["racine : documents,<br/>ratification"]
  R --> F["feuilles : analyse,<br/>ratification, TDD"]
  F --> C["racine : kits dev et démo<br/>confrontés, remise, clôture"]
  C --> D["démo jouée par<br/>scenario-playwright,<br/>relevée au champ"]
  D --> X["retirer<br/>transmissions archivées"]
  X --> O["observation.mjs exporter<br/>journal d'enveloppes"]
```

## 1. Prérequis

- Un clone d'Agent2Prompt, `<dépôt>`, et Node 20 ou plus récent ; Node 22 ou plus récent pour la recette.
- Le dépôt de tickets de l'application, créé par l'orchestrateur C7E à côté de ses dépôts, `depot-tickets.mjs creer` ([mode d'emploi de l'orchestrateur](../orchestrateur-c7e/mode-emploi.md), section 1) : c'est le projet, où tout s'écrit. Depuis 1.9.0, chaque outil du générateur qui écrit s'arrête hors de lui, sans rien écrire.
- Gemini CLI 0.67.0, lancé dans le dépôt de tickets, que le développeur a marqué de confiance.
- La clé du ticket racine, et sa demande : capture MHTML du ticket Jira, ou son texte.
- La copie du projet du fichier d'invariants, `docs/c7e/meso-contrats.md`, avec le bloc de l'acceptable de sa section 8 : sans lui, la génération est refusée (section 5). Facultatif : son référentiel, `docs/c7e/referentiel-meso-contrats.toml` ; à défaut, le modèle de l'orchestrateur.
- Pour jouer la démo : [`scenario-playwright`](../scenario-playwright/mode-emploi.md) 1.8.1, et un environnement de démonstration auquel la fabrication de l'hôte applique les kits.

## 2. Installer le générateur

Depuis la racine du dépôt de tickets de l'application :

```bash
node <dépôt>/tools/installer.mjs generateur-skill-ticket
```

Ailleurs, un dépôt de l'application compris, l'installateur refuse sans rien écrire ; un skill qu'il y avait installé avant en sort par `--retirer` (README du dépôt, « Installer un skill dans Gemini CLI »).

Depuis une installation de second ordre, d'avant le 24 novembre 2026 : [mode d'emploi de la mise à jour](../installation/mode-emploi.md).

Le générateur s'installe comme les autres skills, dans `.gemini/skills/generateur-skill-ticket/`, masqué à Git : il ne remplace aucun skill ni aucun agent déjà installé. Sa transmission porte sa consigne, ses modules et le socle d'observation ; ses outils restent dans le clone, où ils lisent les sources dont héritent les skills de ticket, à leurs versions épinglées. Sans Gemini CLI, la transmission seule suffit : [`transmissions/generateur-skill-ticket-1.9.3.md`](../../transmissions/generateur-skill-ticket-1.9.3.md).

## 3. Faire résoudre un ticket

1. Activer le générateur et lui donner le chemin du clone et la demande. L'IA qualifie le ticket racine avec le module `qualification` de l'orchestrateur, puis le décompose s'il le faut : un fichier TOML par nœud, dans `docs/demandes/<clé>/arbre/`. L'arbre est aussi le plan des commits de la branche : la racine déclare les scénarios de l'US, chacun avec les couches qu'il touche s'il les dit, et `arbre.mjs proposer` propose pour chaque tâche un commit par scénario et par thème, un scénario ne se croisant qu'avec les thèmes de ses couches. Chaque écart au référentiel rencontré en chemin se note dans le relevé d'apprentissage du ticket. Profondeur recommandée : deux niveaux de sous-tickets au plus, quand le ticket le permet ; chaque nœud composé coûte une session, avec ses lectures. Le générateur n'y ajoute aucun plafond, au-delà de sa profondeur maximale, 3 par défaut : le découpage vient du ticket.
2. Vérifier l'arbre et lire le plan : `node <dépôt>/specs/generateur-skill-ticket/outils/arbre.mjs verifier docs/demandes/<clé>/arbre`, puis `plan`, qui liste aussi les commits planifiés. Faire corriger l'arbre, et le plan, jusqu'à ce qu'ils conviennent.
3. Générer : `node <dépôt>/specs/generateur-skill-ticket/outils/generer.mjs generer docs/demandes/<clé>/arbre --sortie <travail>`, `<travail>` hors du projet et des dépôts de l'application, où la génération refuse d'écrire. Aucun token n'est consommé. Pour que l'observateur d'ordre 3 juge hors du modèle de la session, ajouter `--modele-session <modèle> --modele-observateur <modèle>`, deux modèles différents (section 4).
4. Installer et vérifier, depuis le dépôt de tickets : `node <dépôt>/specs/generateur-skill-ticket/outils/installer-arbre.mjs installer <travail>/transmissions`, puis `verifier <clé>`.
5. Lancer la racine : `installer-arbre.mjs lancer <clé>`, qui ouvre Gemini CLI sur le modèle de la session s'il est nommé. Elle fait rédiger les documents de la clé, présente l'arbre avec eux et attend la ratification, puis indique le prochain nœud prêt et sa commande, à lancer dans une nouvelle session.

## 4. Suivre un arbre

- `installer-arbre.mjs liste` : l'état de chaque nœud, du champ d'observation (critères prouvés, en écart, menacés, désaccords, observations attendues) et de la vue augmentée.
- `docs/demandes/<clé>/vue.html` : la vue augmentée, pour le développeur, régénérée par `node .gemini/skills/ticket-<clé>/outils/vue.mjs generer docs/demandes/<clé>`. Elle s'ouvre sur ce qui est à traiter, par gravité.
- Les corrections et les choix du développeur se déposent dans le champ par les skills ; deux corrections au même motif font proposer une adaptation de la méthode à l'observateur d'ordre 2, examinée par celui d'ordre 3, puis retenue ou refusée par le développeur.
- Observateur extérieur : généré avec deux modèles, l'arbre donne à son observateur d'ordre 3 le sien, nommé dans l'en-tête de son agent ; `champ.mjs` inscrit ce modèle à chacune de ses observations, et refuse celle qui retomberait sur le modèle de la session, par exemple si une surcharge des réglages de Gemini CLI, `agents.overrides`, l'y ramène. `champ.mjs etat` dit sur quel modèle juge l'ordre 3. Lancées par la commande d'un nœud dans une session déjà ouverte, les sessions tournent sur le modèle de celle-ci ; seul `lancer` les ouvre sur le modèle nommé. Le modèle ne sort pas du projet à l'export (module [`exterieur`](../../specs/generateur-skill-ticket/modules/exterieur/SKILL.md)).

## 5. L'acceptable de l'arbre : garde, refus, kits et démo

Depuis 1.8.0, l'arbre applique l'acceptable du projet : le bloc de la section 8 de votre fichier d'invariants, qui épingle le noyau commun de l'orchestrateur C7E et y ajoute vos entrées. Sans ce bloc, la génération est refusée : recopiez la section 8 du modèle de l'orchestrateur, ou réépinglez-la ([mode d'emploi de l'orchestrateur](../orchestrateur-c7e/mode-emploi.md), section 8). Le skill racine porte la garde de l'arbre, `outils/acceptable.mjs`, et le noyau commun, `outils/noyau.mjs`, copie identique de celui de l'orchestrateur :

1. Chaque nœud vérifie, à son lancement, l'épinglage du bloc, `acceptable.mjs verifier docs/demandes/<clé>` : un écart l'arrête.
2. Avant chaque action à effet extérieur, commande, écriture, intention ou leçon, le nœud ou l'agent la confronte, `acceptable.mjs confronter`. Un refus cite ses règles, celles du noyau en tête, se dépose au champ et paraît dans la vue ; l'action ne s'exécute pas.
3. Vous répondez à un refus, jamais l'IA : `node .gemini/skills/ticket-<clé>/outils/acceptable.mjs repondre docs/demandes/<clé> --vise <n> --faux-refus --nom "<nom>" --motif "<motif>"`, ou `--deroger`, admis seulement sur une entrée de votre section 8 déclarée dérogeable. Un faux refus laisse l'action refusée ; la réponse se dépose au champ.
4. À la clôture, la racine remet un kit dev par dépôt de l'application que touche le ticket, les commits de l'arbre dans ce dépôt depuis leur base, `kit --dev --depot <nom>`, et le kit démo, les données de démonstration des feuilles et leur nettoyage, `kits/demo/nettoyage.sql` : chacun confronté, avec son manifeste à l'empreinte de son patch, dans le dépôt de tickets, `kits/dev-001-back.json`, `kits/dev-002-front.json` et `kits/demo-001.json` pour une application en deux dépôts, `kits/dev-001.json` pour un seul, puis contrôlé par `verifier-kits.mjs`. Vous validez chaque kit, `acceptable.mjs valider docs/demandes/<clé> --kit docs/demandes/<clé>/kits/dev-001-back.json --nom "<nom>"` ; la fabrication de l'hôte applique chaque kit dev à son dépôt ; la fabrication de l'hôte l'applique, avec son patch et son retour arrière ; puis vous déclarez ce qu'elle a fait, `acceptable.mjs declarer … --applique`, `--echec` ou `--retour-arriere`. Aucune IA n'applique un kit ; un patch retouché après la validation est refusé, « KIT_MODIFIE ».
5. Le kit démo appliqué, la démo se joue sur l'environnement de démonstration, par [`scenario-playwright`](../scenario-playwright/mode-emploi.md), section 14 : chaque scénario du parcours, importé du fichier Gherkin de l'arbre, traduit et ratifié, joué en campagne, sa capture comparée à son image de l'objectif ; l'IA en décrit les écarts, vous jugez. La racine relève ensuite la comparaison au champ, une observation par scénario, `champ.mjs relever-demo docs/demandes/<clé> --noeud <clé> --auteur <nom>` : un scénario joué non conforme ou bloqué, ou jugé en écart, menace les critères qu'il prouve. Vous déclarez enfin le retour arrière du kit démo, son nettoyage.

## 6. Clore, apprendre et retirer

À la clôture de la racine, qu'elle ait des sous-tickets ou non, les kits contrôlés et la campagne d'Agent2Test ouverte sur la remise multi-dépôts, `agent2test.remise/2`, qui nomme le dépôt de tickets et chaque dépôt de l'application, le skill racine verse l'apprentissage du ticket au registre du projet, `docs/c7e/registre-apprentissage.jsonl` : ce qui a été relevé à la qualification, et ce que le champ et les commits du ticket font remonter, chaque entrée à sa profondeur CRI (macro, méso-contrats, méso-composants, micro). Il attend l'ouverture de la campagne : le registre est suivi par Git dès qu'un ticket l'a versionné, et un fichier suivi modifié rendrait la remise périmée. Tu versionnes ensuite toi-même le relevé du ticket et le registre, avec le dossier du ticket ; le skill ne les commite pas. Un motif relevé dans deux tickets devient une proposition : tu la retiens ou la refuses, et c'est toi qui écris ce que tu retiens dans le référentiel ; deux refus le mettent en veille. `node .gemini/skills/ticket-<clé>/outils/apprentissage.mjs registre tendance` montre, ticket après ticket, si le système apprend ou dérive ; `registre propositions --cible generateur` donne en Markdown les évolutions du générateur à porter au dépôt Agent2Prompt. Puis `installer-arbre.mjs retirer <clé>` archive les transmissions dans `docs/demandes/<clé>/skills/`, où elles se versionnent avec le ticket, et retire skills, agents, commandes et relevé. Rien de l'arbre ne reste dans `.gemini`.

Un arbre installé avant 1.9.0 dans un dépôt de l'application en sort sans y rien écrire, après la reprise de l'orchestrateur, `depot-tickets.mjs reprendre`, qui recopie au dépôt de tickets les fichiers des systèmes, champs et registres compris ([mode d'emploi de l'orchestrateur](../orchestrateur-c7e/mode-emploi.md), section 8) : depuis le dépôt de tickets, `installer-arbre.mjs retirer <clé> --sans-archive --workspace <dépôt de l'application>`. Il ne se réinstalle pas depuis la copie de ses transmissions : l'installateur de l'arbre refuse ses copies, qui ne sont plus celles du générateur. Un arbre encore ouvert se régénère donc, depuis ses tickets repris ([mode d'emploi de la mise à jour](../installation/mode-emploi.md), étape 8).

## 7. Exporter les observations

Une fois les tickets fusionnés sur la branche d'intégration du dépôt de tickets, `node <dépôt>/specs/generateur-skill-ticket/outils/observation.mjs exporter --projet .`, depuis le projet, traduit le champ de chaque ticket et le registre d'apprentissage dans le journal d'enveloppes du projet, `docs/c7e/observations.jsonl`, au format du socle d'observation : en ajout seul et chaîné, sans texte ni référence en clair, chaque clé, nœud, chemin ou commit par son empreinte salée. Tu versionnes le journal et sa tête, `docs/c7e/observations.tete`, avec le projet ; l'outil ne commite rien. Le sel de l'instance, tiré au premier export du projet, de quelque système qu'il soit, reste dans le répertoire Git commun du projet, `<git-common-dir>/agent2prompt/sel`, hors de l'arbre de travail : il n'est jamais versionné, affiché ni exporté, et l'export de l'orchestrateur C7E, qui tient son propre journal, `docs/c7e/observations-orchestrateur-c7e.jsonl`, le partage. Un autre clone du projet en a besoin pour continuer les journaux : recopie-le toi-même au même emplacement ; sans lui, tout journal d'enveloppes du projet arrête l'export, plutôt que de changer l'identité de l'instance. Un second export n'ajoute que les enregistrements nouveaux ; `observation.mjs verifier` relève un journal altéré, et `observation.mjs etat` compte les enveloppes par type, par ordre et niveau, et ce qui attend l'export.

## 8. Recette et essais sur le poste

```bash
node --test "specs/generateur-skill-ticket/tests/*.test.mjs"     # depuis la racine du dépôt
SKILL_TICKET_GEMINI=gemini node --test specs/generateur-skill-ticket/tests/installation.test.mjs
```

Chaque contexte de l'arbre, session, agent ou sous-agent, ne charge que ce qu'il applique ou ce qu'il juge : les extraits de ses références, et, par les commandes `sections` et `scenarios` du skill racine, ce qui le concerne des invariants du projet et du fichier Gherkin, qui font foi. Les rapports de contexte des arbres d'exemple le montrent, contexte par contexte (module `mesure`) ; depuis 1.9.2, ils comparent aussi l'orchestrateur à son budget, 25 000 tokens à l'activation et 80 000 pour un ticket, et le plus grand contexte de l'arbre au budget du ticket. Sur le poste, `--budget <tokens>` sur la commande `mesurer`, ou la variable `C7E_BUDGET_TICKET`, règle le budget du ticket : découper un ticket, c'est ramener chaque contexte de son arbre sous ce budget.

Ce qui demande un modèle s'éprouve sur le poste, à chaque ticket réel, avec l'arbre qu'il a produit, et non sur les arbres d'exemple, figés pour la recette automatique : la présentation de l'arbre et l'attente de la ratification (module `installation`, recette P4), la rédaction des documents, l'appel des observateurs, et la mesure réelle des tokens sur une feuille de l'arbre (module `mesure`), avec la clé de Gemini CLI, jamais demandée ni affichée. Ce qui s'écarte de l'attendu se note dans le relevé du ticket.

## 9. Dépannage

| Symptôme | Cause | Remède |
|---|---|---|
| `arbre.mjs verifier` donne des écarts | une règle du référentiel ou de la décomposition n'est pas tenue | corriger le ticket du nœud cité ; une inconnue qui changerait la composition se demande au développeur |
| la génération s'arrête sur une source | une source a changé de version (orchestrateur, socle, référentiel, skill de la boîte à outils) | le générateur doit la reprendre dans une version à lui |
| l'installation refuse un fichier | il a été modifié depuis l'installation, ou n'a pas été écrit par l'installateur | le restaurer, ou `--forcer` en connaissance de cause |
| Gemini CLI ignore les skills | dossier non marqué de confiance | marquer le dossier de confiance dans Gemini CLI ; le générateur ne le fait jamais à la place du développeur |
| la vue est dite périmée | un dépôt a eu lieu depuis sa génération | la régénérer |
| un nœud dit les invariants du projet différents de ceux de sa production, ou leur copie absente | `docs/c7e/meso-contrats.md` a changé depuis la génération de l'arbre, ou n'existe pas dans le projet | la copie du projet fait foi : le nœud dit d'abord les sections qui diffèrent ; pour produire l'arbre sur cet état, le régénérer avec `--invariants-projet docs/c7e/meso-contrats.md` |
| Agent2Test dit la remise périmée, un fichier suivi modifié : `docs/c7e/registre-apprentissage.jsonl` | la clôture d'apprentissage a eu lieu avant l'ouverture de la campagne | mettre l'ajout de côté, `git stash push docs/c7e/registre-apprentissage.jsonl`, ouvrir la campagne, puis le reprendre, `git stash pop` ; ensuite seulement, versionner relevé et registre |
| l'export dit le sel de l'instance absent, ou qu'il n'est pas celui du journal | nouveau clone, sel effacé ou remplacé, alors que le journal existe | recopier dans `<git-common-dir>/agent2prompt/sel` le sel du clone qui a commencé le journal ; ne jamais le versionner |
| l'export dit une source altérée | un champ ou le registre a été modifié hors de leurs scripts | `champ.mjs verifier` ou `apprentissage.mjs registre verifier` en donne le détail ; une source altérée ne s'exporte pas |
| l'export dit le journal altéré, ou Git un conflit dans `docs/c7e/observations.jsonl` | le journal a été modifié à la main, ou exporté sur deux branches | reprendre le journal et sa tête de la branche d'intégration, puis exporter de nouveau, sur elle seule |
| un nœud s'arrête au lancement : « acceptable non conforme » | le bloc de la section 8 du fichier d'invariants manque, ou n'épingle plus le noyau à sa version et à son empreinte | recopier la section 8 du modèle de l'orchestrateur, ou la réépingler ; l'IA ne l'écrit pas |
| une action est refusée par la garde | elle enfreint une règle du noyau, de la méthode ou du projet, que le refus cite | la faire autrement, ou répondre au refus : faux refus, ou dérogation sur une entrée du projet déclarée dérogeable |
| « KIT_MODIFIE » à la déclaration d'un kit | son patch a changé depuis la validation | faire remettre le kit par la racine, puis le valider de nouveau |
| « kit démo incomplet » | des données de démonstration sans leur nettoyage, `kits/demo/nettoyage.sql` | faire écrire le nettoyage par la racine : sans lui, pas de retour arrière |
| un outil s'arrête : « dépôt de tickets non conforme » | le projet n'est pas le dépôt de tickets de l'application : hors de Git, un dépôt distant, `docs/c7e/depots.json` absent, ou un dépôt de l'application qui suit un fichier des systèmes | lancer depuis le dépôt de tickets ; sinon le créer, ou y reprendre une installation antérieure, avec l'orchestrateur, `depot-tickets.mjs creer` ou `reprendre` |
| la garde refuse une écriture, `application-hors-livrable`, ou `git remote` | l'écriture vise, dans un dépôt de l'application, ce qui n'est pas le livrable ; ou la commande, un dépôt distant | écrire au dépôt de tickets ; seul le code et les tests du ticket vont au dépôt de l'application ; ces règles ne se dérogent pas |
| la génération refuse son dossier de sortie | il est dans un dépôt de l'application | prendre un dossier de travail hors des dépôts de l'application |
| la génération refuse les modèles | `--modele-observateur` sans `--modele-session`, deux modèles égaux, ou un nom mal formé | nommer les deux, différents, en lettres, chiffres, points, tirets, soulignés et barres obliques ; ou aucun |
| un dépôt d'ordre 3 est refusé, « tourne sur le modèle de la session » ou « modèle introuvable » | une surcharge des réglages de Gemini CLI ramène l'observateur d'ordre 3 au modèle de la session, ou son agent n'est pas installé | retirer la surcharge, ou la régler sur un autre modèle ; réinstaller l'arbre si l'agent manque |
