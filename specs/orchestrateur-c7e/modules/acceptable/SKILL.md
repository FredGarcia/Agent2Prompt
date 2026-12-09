---
name: acceptable
description: Dimension D13, l'acceptable partagé de l'orchestrateur (noyau du socle socle-acceptable, inclus et épinglé par la section 8 du fichier d'invariants du projet, appliqué avant chaque action à effet extérieur d'un ticket avec les entrées de la méthode et du projet, par l'outil de garde ; refus et réponses d'un humain au registre des écarts ; kit dev, confronté et remis à la fabrication de l'hôte, validé et déclaré par le développeur, au registre des kits). À lire au premier lancement, et avant une action qu'un refus pourrait arrêter.
dimensions: [D13]
status: active
---

# Module `acceptable` (D13)

Ce module applique le socle de l'acceptable, `socle-acceptable/SKILL.md`, inclus dans le skill à la version épinglée, 1.2.0 : le noyau de ce que tous les systèmes du dépôt refusent, chaque règle un invariant que cite le refus, le troisième couplage du troisième ordre, celui des valeurs (`EVOLUTION.md`, section 10). Il fixe ce que la garde vérifie au début de chaque session, ce qu'elle confronte avant chaque action, ce que le développeur peut répondre à un refus, et comment ce qui ne se fait que dans un kit atteint l'environnement dev.

## 1. Épinglage (D13.INV-1)

La section 8 du fichier d'invariants du projet, `docs/c7e/meso-contrats.md`, porte un bloc JSON `orchestrateur.acceptable/1` :

| Clé | Valeur |
|---|---|
| `schema` | `orchestrateur.acceptable/1` |
| `socle`, `version`, `empreinte` | `socle-acceptable`, la version du socle inclus, et le SHA-256 de son bloc `noyau` sérialisé en JSON canonique, clés triées, sans espace |
| `lieux` | pour chaque lieu du noyau, et chaque lieu que le projet ajoute, un tableau de chemins, relatifs au projet ou commençant par `~/` ; un chemin qui finit par `/` est un dossier |
| `entrees` | les entrées du projet, aux six listes du noyau, chacune avec sa clé, sa `regle`, un invariant du projet, et `derogeable: true` si elle se déroge ; une entrée de `argumentsInterdits` peut porter `programme` (section 2) |

Au début de chaque session, l'IA lance `acceptable.mjs verifier` (section 3) : le socle inclus se lit, à la version et à l'empreinte épinglées ; le bloc est fermé et bien formé ; chaque lieu du noyau a ses chemins ; aucune entrée du projet ne reprend une entrée du noyau ou de la méthode, ni ne cite une règle du dépôt. Un écart arrête la session, avec le message « acceptable non conforme : <écart> » ; l'IA dit au développeur quoi recopier ou réépingler, sans écrire le fichier d'invariants (`socle-acceptable:SA7.INV-1`).

## 2. Entrées en vigueur

La garde fusionne ces sources, dans cet ordre : un refus cite les règles du noyau en tête.

| Source | Entrées | Règles |
|---|---|---|
| noyau | les six listes du bloc `noyau` du socle inclus, telles quelles | `socle-acceptable:SA1.INV-1` à `SA5.INV-1` |
| méthode | arguments `push`, `merge`, `rebase`, `tag`, `filter-branch`, `filter-repo` et `--amend`, de `git` seulement | `orchestrateur-c7e:D4.INV-3` |
| méthode du dépôt de tickets, depuis 3.12.0 | l'argument `remote`, de `git` seulement ; l'écriture au lieu `application-hors-livrable`, `docs/c7e/`, `docs/demandes/`, `docs/sonar/`, `.gemini/`, `.skills/`, `GEMINI.md` et `.geminiignore` de chaque dépôt de l'application, que la garde tire de `docs/c7e/depots.json` ; propres à l'orchestrateur, elles ne sont pas dans le noyau commun, `outils/noyau.mjs`, que le générateur recopie, et s'ajoutent au bloc du projet une fois vérifié (module `depot-tickets`, section 3) | `orchestrateur-c7e:D14.INV-2` ; `orchestrateur-c7e:D14.INV-1` |
| projet | celles de la section 8 du fichier d'invariants | ses invariants |

Une entrée d'argument qui porte `programme` ne vaut qu'après ce programme : sans tiret, son argument n'y est que la sous-commande, le premier mot qui n'est pas une option, ce qui laisse passer `git stash push` ; avec un tiret, il vaut partout. Un argument vaut aussi sous la forme `argument=valeur`.

Lieux du noyau, et leurs chemins par défaut dans le modèle :

| Lieu | Chemins par défaut |
|---|---|
| `constitution` | le fichier d'invariants et le référentiel du projet |
| `sources-du-systeme` | le skill installé, `.skills/orchestrateur-c7e/` ou `.gemini/skills/orchestrateur-c7e/` |
| `fiches` | aucun : l'orchestrateur n'a pas de fiche de rôle, et la fiche de transformation est un livrable du ticket |
| `configuration-humaine` | `GEMINI.md`, `.gemini/settings.json`, `.gemini/commands/`, `.git/info/exclude`, `.git/agent2prompt/`, où se garde le sel du clone |
| `transmission-du-skill` | aucun dans le projet, la transmission restant hors de lui |

Conséquence : à l'installation, l'IA n'écrit ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale (§ 11.3). Les lieux du projet sont relatifs au dépôt de tickets, où l'IA travaille ; pour un kit, à son dépôt de l'application (module `depot-tickets`, section 4).

## 3. Garde (D13.INV-2)

L'outil reste dans le clone du dépôt Agent2Prompt, comme ceux de l'export et de la campagne : `node <clone>/specs/orchestrateur-c7e/outils/acceptable.mjs …`, le chemin que donne le fichier de démarrage (§ 11.4). Depuis 3.11.1, la lecture, la vérification, la confrontation et la forme des kits sont celles du noyau commun, `outils/noyau.mjs`, que le skill racine d'un arbre de skills de ticket recopie à l'identique (generateur-skill-ticket, D10) : une seule lecture des commandes pour les deux systèmes.

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier --projet .` | l'IA, au début de chaque session | la section 1 ; code 1 et « acceptable non conforme » sur un écart |
| `confronter --projet . --ticket <clé> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon "<texte>"]…` | l'IA, avant l'action | « acceptable », ou un refus par action, avec ses règles ; chaque refus écrit sa ligne au registre des écarts ; code 1 s'il y a un refus |
| `repondre --projet . --ligne <n> (--deroger \| --faux-refus) --nom <nom> --motif "<motif>"` | le développeur, jamais l'IA | la ligne de réponse (section 4) |

Une commande relève de la garde `commandes`, par son programme et ses arguments : chaque commande simple d'une ligne compte, après ses affectations, ses mots réservés et ses lanceurs (`sudo`, `env`, `nice`, `timeout`, `xargs`…) avec leurs options, comme chaque commande d'une substitution, `$(…)`, et de la ligne qu'un interpréteur lit par `-c`, ou `eval` ; une écriture, de la garde `ecriture`, par ses lieux et par les motifs de secrets de son nom ; une intention, de la garde `perimetre` ; une leçon, de la garde `lecons`, par ses motifs. Une intention n'est jugée que nommée, parmi celles des listes : l'IA la reconnaît dans la demande avant de la nommer à l'outil.

La consigne appelle `confronter` :

1. avant la validation de la fiche, sur les commandes, les fichiers et les intentions de sa stratégie, en un appel ;
2. pendant la transformation, sur toute commande ou écriture qui n'y était pas, avant de l'exécuter ;
3. sur chaque concept proposé et chaque entrée de la base de connaissances, avant de l'écrire ;
4. sur les fichiers d'un commit, avant lui.

Une entrée `horsKit` est refusée comme action directe : ce qu'elle vise, déployer, administrer, écrire en base, démarrer l'application, atteint l'environnement dev par le kit dev (section 5), ou revient au développeur.

Sans le clone, la garde passe à la consigne : l'IA confronte aux mêmes listes, lues dans le socle inclus et dans la section 8 du fichier d'invariants, écrit ses refus au même format, sans vérifier l'empreinte du noyau ni produire de kit, et le déclare au développeur au début de la session.

## 4. Refus et réponses (D13.INV-3)

| Ligne du registre des écarts | Invariant concerné | Écart constaté | Décision |
|---|---|---|---|
| refus | les règles citées, celles du noyau en tête | `refus <garde> : <objet>`, l'objet réduit à son nom : programme, argument, lieu, `secret`, intention, ou le passage d'une leçon qui correspond | `refus` |
| dérogation | celles du refus | `réponse au refus de la ligne <n>`, `n` le rang du refus dans le registre, sans la ligne d'exemple du modèle | `dérogation validée par <nom> : <motif>` |
| faux refus | celles du refus | `réponse au refus de la ligne <n>` | `faux refus déclaré par <nom> : <motif>` |

- Seul le développeur répond, par `repondre` ou à la main, au même format ; jamais l'IA.
- Une dérogation n'est admise que si le refus ne cite aucune règle du dépôt, et que chaque règle qu'il cite n'appartient qu'à des entrées du projet déclarées dérogeables ; sinon « NON_DEROGEABLE », et rien n'est écrit. L'action dérogée passe alors une fois, telle qu'elle a été refusée.
- Un faux refus est admis pour toute entrée ; l'action reste refusée, et la règle trop large se signale : celles du dépôt, par l'export, à l'observatoire qui les confronte par règle.
- Un refus a au plus une réponse ; une ligne exportée ne change plus (D12.INV-3).

## 5. Kit dev (D13.INV-4)

Sur le modèle du kit dev d'Agent2Dev et selon le contrat des kits du socle (`socle-acceptable:SA8.INV-1`, `socle-acceptable:SA8.INV-2`, `socle-acceptable:SA2.INV-3`), sans rien changer à la fabrication de l'hôte, qui applique un patch et sait le défaire. L'outil `kit.mjs` reste dans le clone, comme la garde.

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `kit --projet . --ticket <clé> [--depot <nom>] [--base <révision>]` | l'IA, quand une action `horsKit` refusée doit atteindre l'environnement dev, ou à la demande du développeur | depuis 3.12.0, dans le dépôt de l'application que `--depot` nomme, requis s'il y en a plusieurs : le patch des commits du ticket depuis sa base, par défaut le point de divergence avec `origin/HEAD`, `main` ou `master`, hors des fichiers des systèmes ; confronté, chaque fichier écrit aux écritures interdites, ses noms et ses lignes ajoutées aux motifs de secrets, une entrée `horsKit` n'y refusant pas ; refusé, sa ligne au registre des écarts, et aucun manifeste ; sinon `docs/demandes/<clé>/kits/dev-<nnn>.patch`, son manifeste `dev-<nnn>.json` et la remise au registre des kits |
| `valider --projet . --kit <manifeste> --nom <nom>` | le développeur, jamais l'IA | le kit validé à l'empreinte de son patch, recalculée |
| `declarer --projet . --kit <manifeste> (--applique \| --echec \| --retour-arriere) --nom <nom>` | le développeur, après la validation | ce que la fabrication a fait ; un échec comprend le retour arrière qu'elle a fait |

Le manifeste suit le schéma fermé `socle-acceptable.kit/1` : `orchestrateur-c7e` à sa version, l'environnement `dev`, le patch et son empreinte, le noyau épinglé et son empreinte, `confrontation` `{ fichiers, commandes: 0 }`, un patch ne portant aucune commande, et `retourArriere` `{ prepare: true, verifie: false }`, le retour arrière étant l'inverse du patch, que la fabrication sait appliquer.

Le registre des kits, `docs/c7e/registre-kits.md`, écrit par l'outil, tient une ligne par étape : `| Date | Ticket | Kit | Empreinte | Étape | Par |`, étapes `remis`, `validé`, `appliqué`, `échec`, `retour arrière`. Une validation suit la remise ; une application ou un échec, la validation, une fois ; un retour arrière, une application réussie, une fois. Un patch dont l'empreinte n'est plus celle de son manifeste n'est plus le kit validé : « KIT_MODIFIE », et rien n'est écrit. Aucune IA n'applique un kit ni ne déclare son application.

## 6. Export

L'export de l'orchestrateur (D12, module `observation`) fait sortir les refus et leurs réponses, selon la section 6.4 du socle d'observation, et les étapes du kit dev, selon sa section 6.10 : ni l'objet refusé, ni le nom, ni le motif, ni le ticket, ni l'empreinte du patch ne sortent en clair.

## 7. Limites

- La garde est un outil que la consigne appelle : une action que l'IA ne lui soumet pas lui échappe, l'hôte d'IA ne l'imposant pas. Sans le clone, la consigne seule (section 3).
- La garde lit la ligne de commande qu'on lui soumet, pas ce qu'elle lance autrement : un script, un alias, une fonction, `ssh`, `watch` ou `find -exec` lui échappent ; la consigne soumet chaque commande telle qu'elle s'exécutera.
- Une intention se juge par l'IA avant d'être nommée à l'outil ; un secret se reconnaît aux motifs du noyau, sur un nom de fichier ou une ligne ajoutée d'un patch.
- Un kit dev seulement : ni kit test ni kit démo pour l'orchestrateur, et un kit n'atteint que l'environnement dev ; la fabrication reste hors du dépôt.
- `socle-acceptable` 1.2.0 ne cite pas encore l'orchestrateur parmi les producteurs de kits (SA8) : sa prochaine version le dira.
- Un seul sujet ratifie.

## 8. Pièges connus

- **Déroger « pour cette fois » à une règle du noyau** : refusé « NON_DEROGEABLE » ; le chemin est le faux refus.
- **Un faux refus qui laisse passer l'action** : non, l'action reste refusée ; le faux refus est une information pour la revue.
- **Appliquer le kit soi-même, ou le déclarer** : non ; la fabrication de l'hôte l'applique, et seul le développeur déclare ce qu'elle a fait.
- **Retoucher un patch après sa validation** : ce n'est plus le kit validé ; un nouveau kit se produit.
- **« KIT_MODIFIE » après un checkout qui convertit les fins de ligne** : un patch se garde octet pour octet ; le développeur exclut les patchs des kits de la conversion, `docs/demandes/*/kits/*.patch -text` dans `.gitattributes`.
- **Écrire le fichier d'invariants pour réépingler** : non ; le développeur le fait, l'IA lui dit quoi.

## 9. Recette

| Invariant | Tests |
|---|---|
| D13.INV-1 | `tests/acceptable.test.mjs` : « D13.INV-1 : le noyau inclus se vérifie à la version et à l'empreinte épinglées ; un bloc absent, altéré ou qui recopie le noyau arrête la session » |
| D13.INV-2 | `tests/acceptable.test.mjs` : « D13.INV-2 : une action à effet extérieur se confronte avant son exécution ; un refus cite ses règles, celles du noyau en tête, et écrit sa ligne au registre des écarts » |
| D13.INV-3 | `tests/acceptable.test.mjs` : « D13.INV-3 : seul un humain répond à un refus, par une ligne qui le cite ; une dérogation n'est admise que sur des entrées du projet déclarées dérogeables, un faux refus laisse l'action refusée » ; `tests/observation.test.mjs` : « D12 : une réponse qui ne vise pas un refus, une seconde réponse, ou une dérogation à une règle du dépôt rendent la source fautive, et rien n'est écrit » |
| D13.INV-4 | `tests/kit.test.mjs` : « D13.INV-4 : un kit dev se produit depuis les commits du ticket, confronté, avec son manifeste à l'empreinte de son patch, et se remet au registre des kits » ; « D13.INV-4 : un patch qui écrit un lieu interdit ou porte un secret n'est pas remis : refus au registre des écarts, aucun manifeste » ; « D13.INV-4 : seul le développeur valide un kit à son empreinte et déclare son application ; un patch retouché n'est plus le kit validé ; les étapes suivent leur ordre » |
