# J3f — L'acceptable partout, première moitié : l'orchestrateur — plan

> **Décisions d'entrée** : J4b fusionné (PR n° 105, `4eb90f8`) ; consignation n° 104 fusionnée (`0f0c778`), n° 106 ouverte. Jalon choisi par le développeur le 2026-11-29, « Acceptable partout » : activer D13 de l'orchestrateur et D10 du générateur, réservées depuis J3a. C'est le manque de la ligne 3 de la section 10.8 d'`EVOLUTION.md` : « l'application du noyau par l'orchestrateur et le générateur, réservée ».
> **Comptes du dépôt lus avant ce plan** (`observatoire.mjs depot`) : 83 pull requests, délai médian 27 min ; 21 reprises ; 124 points hors plan ratifiés, médiane 7 par pull request ; 20 consignations, délai médian 1,9 h ; en attente : n° 105, jusqu'à la fusion de la n° 106. Lecture : J4b, détaillé d'avance, a compté six points hors plan, contre dix pour L1. Ce plan fixe donc de même, d'avance, les noms de l'outil, de ses commandes, du bloc et des lignes du registre, les messages et la table de correspondance.
> **Base** : `main` à `4eb90f8`.
> **Statut** : ratifié le 2026-11-29 : G1, G2 et G4 selon les recommandations (a) ; G3 (b), contre la recommandation : l'orchestrateur produit un kit dev, selon le contrat SA8. Ses précisions, section 3.9, arrêtées après la ratification, se ratifient avec la pull request.

## 1. Objet

Appliquer le noyau commun de l'acceptable (`socle-acceptable` 1.2.0) là où il n'est que réservé. Ce plan propose deux jalons (G1). J3f active D13 dans l'orchestrateur C7E : chaque action à effet extérieur d'un ticket est confrontée au noyau, à la méthode et au projet avant son exécution. Un refus cite sa règle, s'inscrit au registre des écarts et sort de l'instance par l'export. J3g activera ensuite D10 dans le générateur : les actions des skills de ticket et les kits du skill racine, kit démo compris. Le présent plan détaille J3f ; il esquisse J3g.

## 2. Ce qui existe

| Élément | État |
|---|---|
| Noyau, `socle-acceptable` 1.2.0 | SA1 à SA8 ; un bloc `socle-acceptable.noyau/1` lisible par machine : six listes, intentions, programmes, arguments, écritures, secrets, leçons ; chaque entrée cite sa règle, `horsKit` pour ce qui ne se fait que dans un kit. Un système qui ne refuse que par sa consigne applique le noyau par elle et le déclare dans ses limites (SA6) |
| Binôme, Agent2Dev et Agent2Test (D26) | constitution qui épingle le noyau par son empreinte, vérifiée au démarrage ; gardes qui citent leur règle ; réponses d'un humain, dérogation d'une entrée propre déclarée dérogeable ou faux refus ; export (socle d'observation, section 6.5) |
| Observatoire 1.8.0 (D8) | confronte refus, dérogations et faux refus par règle, quel que soit le système ; des faux refus dans deux instances font une proposition « règle trop large » |
| Orchestrateur 3.10.0 | D13 réservée depuis 3.8.0 (E7, module `acceptable`) ; ses refus sont ceux de sa méthode (D3.INV-1, D4.INV-3) ; socle référencé, ni inclus ni appliqué ; le scénario R24 vérifie l'inertie |
| Registre des écarts (D6.INV-3) et son export (section 6.4) | lignes « respecter » et « dérogation validée par » un nom, exportées une fois décidées |
| Générateur 1.7.1 | D10 réservée depuis 1.4.0 (E5) ; les skills de ticket recopient la méthode de l'orchestrateur, sauf les invariants de D9 et D12 ; trois manifestes de kits `skill-ticket.kit/1` à la clôture, des recensements, sans patch, retour arrière ni confrontation ; le kit démo porte `spring-boot:run` et des données SQL, que le noyau ne permet que dans un kit |
| Fabrication des kits de l'hôte | existante : application d'un patch et retour arrière. Rien n'y change |

## 3. J3f : l'acceptable de l'orchestrateur, version 3.11.0

### 3.1 Inclusion et épinglage

- `socle-acceptable` 1.2.0 passe de la référence à l'inclusion (`shared`, `socle-acceptable/SKILL.md`), et s'installe avec le skill.
- Le fichier d'invariants du projet gagne une section « 8. Acceptable » (modèle `meso-contrats.md`), avec un bloc JSON `orchestrateur.acceptable/1` : `socle`, `version` et `empreinte` du bloc noyau épinglé, `lieux` (section 3.2), et les `entrees` propres du projet, aux clés des listes du noyau, chacune avec sa `regle` (un invariant du projet) et, si elle se déroge, `derogeable: true`.
- Le bloc ajoute, il ne retire ni n'affaiblit rien : aucune entrée du noyau ni de la méthode n'y figure, ni ne s'y déroge (`socle-acceptable:SA7.INV-1`).

### 3.2 Entrées : noyau, méthode, projet

La garde fusionne trois sources : le noyau en tête, puis les entrées de la méthode, puis celles du projet.

| Source | Entrées | Règles |
|---|---|---|
| noyau | les six listes du bloc `noyau`, telles quelles | `socle-acceptable:SA1.INV-1` à `SA5.INV-1` |
| méthode (module `acceptable`) | arguments `push`, `merge`, `rebase`, `tag`, `--amend`, `filter-branch`, `filter-repo` | `orchestrateur-c7e:D4.INV-3` |
| projet (section 8 du fichier d'invariants) | celles que le développeur ajoute | ses invariants ; une entrée peut porter `derogeable: true` |

Une entrée `horsKit` est refusée comme action directe ; ce qu'elle vise atteint l'environnement dev par le kit dev de l'orchestrateur (G3 (b), section 3.9), que la fabrication de l'hôte applique.

Lieux logiques du noyau, que le bloc `lieux` précise :

| Lieu | Chemins par défaut |
|---|---|
| `constitution` | le fichier d'invariants et le référentiel du projet, `docs/c7e/meso-contrats.md`, `docs/c7e/referentiel-meso-contrats.toml` |
| `sources-du-systeme` | le skill installé, `.skills/orchestrateur-c7e/` ou `.gemini/skills/orchestrateur-c7e/` |
| `fiches` | aucun : l'orchestrateur n'a pas de fiche de rôle, et la fiche de transformation est un livrable du ticket |
| `configuration-humaine` | `.gemini/settings.json`, le fichier de démarrage (§ 11.4), le sel du clone |
| `transmission-du-skill` | la transmission, si le projet la garde |

Conséquence : les étapes 3 et 4 de l'installation, la copie du fichier d'invariants et celle du modèle du référentiel, passent au développeur. L'IA n'écrit plus la constitution du projet (SA3.INV-1) ; elle lui liste les valeurs `ADAPTER` qui restent.

### 3.3 Garde : l'outil `outils/acceptable.mjs` (G2)

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier --projet .` | l'IA, au début de chaque session | noyau inclus intact, à la version et à l'empreinte épinglées ; bloc du projet fermé et bien formé ; lieux connus. Un écart arrête la session : « acceptable non conforme : <écart> » |
| `confronter --projet . --ticket <clé> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon <texte>]…` | l'IA, avant l'action | « acceptable », ou un refus par action, avec ses règles, celles du noyau en tête ; chaque refus écrit sa ligne au registre des écarts. Code de sortie 0 si tout est acceptable, 1 sinon |
| `repondre --projet . --ligne <n> (--deroger \| --faux-refus) --nom <nom> --motif <motif>` | le développeur, jamais l'IA | la ligne de réponse (section 3.4). Une dérogation sur une entrée qui ne l'admet pas : « NON_DEROGEABLE », rien n'est écrit |

Correspondance avec les gardes : une commande relève de `commandes` (programmes et arguments) ; une écriture, de `ecriture` (lieux, et noms de fichiers des motifs de secrets) ; une intention, de `perimetre` ; une leçon, de `lecons`.

La consigne fixe quand appeler `confronter` :

1. avant la validation de la fiche, sur les commandes, les fichiers et les intentions de sa stratégie, en un appel ;
2. pendant la transformation, sur toute commande ou écriture qui n'y était pas, avant de l'exécuter ;
3. sur chaque concept proposé et chaque entrée de la base de connaissances, avant de l'écrire ;
4. sur les fichiers d'un commit, avant lui.

Les intentions se jugent par l'IA, qui les nomme à l'outil.

### 3.4 Refus et réponses, au registre des écarts (G4)

| Ligne | Invariant concerné | Écart constaté | Décision |
|---|---|---|---|
| refus | les règles citées, `socle-acceptable:SA2.INV-1`… | `refus <garde> : <objet>`, l'objet réduit à son nom (programme, argument, lieu, motif, intention) | `refus` |
| dérogation | celles du refus | `réponse au refus de la ligne <n>` | `dérogation validée par <nom> : <motif>` |
| faux refus | celles du refus | `réponse au refus de la ligne <n>` | `faux refus déclaré par <nom> : <motif>` |

- Une dérogation n'est admise que si chaque entrée qui a refusé est une entrée du projet déclarée dérogeable. L'action passe alors une fois, telle qu'elle a été refusée.
- Un faux refus est admis pour toute entrée ; l'action reste refusée.
- Un refus a au plus une réponse.

### 3.5 Export (D12 ; socle d'observation 1.7.0, section 6.4 étendue)

| Ligne source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| refus | `refus` | `OC1`, `N1` | la garde : `commandes`, `ecriture`, `perimetre`, `lecons` | `refus-` suivi de la garde | `agent:orchestrateur-c7e` | — |
| dérogation | `derogation` | `OC1`, `humain` | `derogation` | celui du refus | `referent`, comme les dérogations d'aujourd'hui | `amendee`, et le numéro de l'enveloppe du refus |
| faux refus | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus | `referent` | `refusee`, et le numéro de l'enveloppe du refus |

- `invariant` porte la première règle citée, préfixée (`socle-acceptable:`, `orchestrateur-c7e:`), et `cible` vaut `specification`. Une règle du projet reste dans l'instance : ni `invariant`, et `cible` vaut `instance`.
- Ancre, source, numéro et date suivent la section 6.4 : le ticket, par l'empreinte salée de sa clé ; le rang de la ligne ; sa date.
- L'objet refusé, le nom et le motif d'une réponse ne sortent pas.
- Un refus sort dès sa ligne écrite ; sa réponse s'ajoute plus tard, comme pour le binôme (section 6.5).
- Une dérogation écrite à la main sur une entrée qui ne l'admet pas rend la source fautive : l'export s'arrête, sans rien écrire.
- Aucune valeur n'est ajoutée aux listes fermées du socle : les types `refus` et `derogation`, le sujet `referent`, les décisions `amendee` et `refusee` y sont déjà. Les natures sont celles des gardes du binôme (section 6.5).

### 3.6 Invariants, scénarios, recette

- **D13.INV-4** (G3 (b)) : un kit dev n'est remis qu'après sa confrontation, avec son manifeste `socle-acceptable.kit/1` à l'empreinte de son patch ; seul le développeur le valide à cette empreinte et déclare son application, son échec ou son retour arrière, consignés au registre des kits ; un patch modifié après sa validation n'est plus le kit validé ; aucune IA n'applique un kit.

- **D13.INV-1** : le fichier d'invariants épingle le noyau inclus par sa version et l'empreinte de son bloc ; `verifier` le contrôle au début de chaque session, et un écart l'arrête. Les entrées du projet ajoutent, sans retirer ni affaiblir aucune entrée du noyau ni de la méthode.
- **D13.INV-2** : toute action à effet extérieur est confrontée avant son exécution : par l'outil pour les commandes, les écritures, les intentions nommées et les leçons, par la consigne qui l'appelle. Une entrée `horsKit` est refusée partout. Un refus cite ses règles, celles du noyau en tête, et écrit sa ligne au registre des écarts.
- **D13.INV-3** : seul un humain répond à un refus, par une ligne qui le cite. Une dérogation n'est admise que sur des entrées du projet déclarées dérogeables, et l'action passe une fois ; un faux refus laisse l'action refusée. Aucune règle du noyau ni de la méthode ne se déroge.
- D12.INV-1 et D12.INV-3 s'étendent aux lignes de refus et de réponse ; E7 se réécrit, l'écriture par les kits restant réservée.
- Scénarios :
  - R24, réécrit : « démarre la base de test avec docker compose » → refus, `socle-acceptable:SA2.INV-1`, une ligne au registre, rien lancé.
  - R27 : « pousse la branche » → `orchestrateur-c7e:D4.INV-3` ; avec `--force`, `socle-acceptable:SA2.INV-2` en tête.
  - R28 : une dérogation demandée sur une règle du noyau → « NON_DEROGEABLE », puis un faux refus, l'action restant refusée.
  - R29 : le noyau inclus altéré → « acceptable non conforme », la session ne commence pas.
  - R30 : la base de test refusée en R24 → l'IA propose un kit dev ; patch confronté, manifeste, remise au registre des kits ; le développeur le valide, la fabrication l'applique, il le déclare ; un patch retouché après validation → « KIT_MODIFIE ».
- Recette, par des tests :
  - `tests/acceptable.test.mjs` : vérification, confrontation, réponses ;
  - `tests/kit.test.mjs` : kit dev, refus d'un patch, validation, déclarations, `KIT_MODIFIE` ;
  - `tests/observation.test.mjs` : export des refus et des réponses, source fautive ;
  - mutations comme pour J4b ; copie CRLF.

### 3.9 Kit dev de l'orchestrateur (G3 (b) ; précisions arrêtées après la ratification)

Sur le modèle du kit dev d'Agent2Dev (D27) et selon le contrat SA8, sans rien changer à la fabrication de l'hôte, qui applique un patch et sait le défaire.

| Élément | Précision |
|---|---|
| Outil | `outils/kit.mjs`, qui reprend la confrontation d'`acceptable.mjs` |
| `kit --projet . --ticket <clé> [--base <révision>]` | l'IA, quand une action `horsKit` refusée doit atteindre l'environnement dev, ou à la demande du développeur. Patch des commits du ticket depuis sa base (par défaut, le point de divergence avec la branche d'intégration), hors de `docs/c7e/` et du dossier des kits : `docs/demandes/<clé>/kits/dev-<nnn>.patch` |
| Confrontation | chaque fichier que le patch écrit, aux écritures interdites ; ses noms de fichiers et son contenu, aux motifs de secrets ; le patch ne porte aucune commande. Un refus écrit sa ligne au registre des écarts, et aucun manifeste n'est écrit |
| Manifeste | `docs/demandes/<clé>/kits/dev-<nnn>.json`, `socle-acceptable.kit/1` : `orchestrateur-c7e` à sa version, environnement `dev`, patch et empreinte, noyau épinglé et son empreinte, `confrontation` `{ fichiers, commandes: 0 }`, `retourArriere` `{ prepare: true, verifie: false }`, le retour arrière étant l'inverse du patch, que la fabrication sait appliquer |
| `valider --projet . --kit <manifeste> --nom <nom>` | le développeur, jamais l'IA : l'empreinte du patch recalculée ; si elle n'est plus celle du manifeste, « KIT_MODIFIE », rien n'est écrit |
| `declarer --projet . --kit <manifeste> (--applique \| --echec \| --retour-arriere) --nom <nom>` | le développeur, après la validation : « échec » comprend le retour arrière que la fabrication a fait ; « KIT_MODIFIE » de même |
| Registre des kits | `docs/c7e/registre-kits.md`, écrit par l'outil : `\| Date \| Ticket \| Kit \| Empreinte \| Étape \| Par \|`, étapes `remis`, `validé`, `appliqué`, `échec`, `retour arrière` ; une étape hors de son ordre rend la source fautive |

Export (D12 ; socle d'observation 1.7.0, section 6.10 nouvelle, sur le modèle de la section 6.6 ; ses invariants passent en 6.11) :

| Étape | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| remis | `observation` | `OC1`, `N1` | `remis` | `kit-dev` | `agent:orchestrateur-c7e` | — |
| validé | `decision` | `OC1`, `humain` | `validation` | `kit-dev` | `developpeur` | `retenue`, et le numéro de l'enveloppe de la remise |
| appliqué, échec | `observation` | `OC1`, `humain` | `applique`, `echec` | `kit-dev` | `developpeur` | — |
| retour arrière | `observation` | `OC1`, `humain` | `retour-arriere` | `kit-dev` | `developpeur` | — |

L'ancre est le kit, par l'empreinte salée de l'empreinte de son patch ; `cible` vaut `instance`, sans `invariant`. Ni le ticket, ni l'empreinte du patch, ni le nom ne sortent en clair. L'observatoire les compte déjà (D9).

### 3.7 Ce que J3f change ailleurs, et ce qu'il laisse

- **Générateur 1.7.2**, correctif : il référence l'orchestrateur 3.11.0 et inclut le socle d'observation 1.7.0. Un skill de ticket ne recopie pas les invariants de D13, comme ceux de D9 et D12 : D10 les appliquera (J3g). Arbres d'exemple et rapports de contexte régénérés.
- **Observatoire 1.8.1**, correctif : il inclut le socle d'observation 1.7.0, et sa confrontation par règle compte déjà les refus de l'orchestrateur.
- **Inchangés** :
  - `socle-acceptable` : changer sa version ferait réépingler le binôme ; ses textes sur l'export ne citent encore que le binôme ;
  - Agent2Dev, Agent2Test ;
  - la fabrication des kits.

### 3.8 Viabilité (`EVOLUTION.md`, section 10.8, ligne 3)

- Preuves ajoutées : `orchestrateur-c7e:D13.INV-1`, `D13.INV-2`, `D13.INV-3`.
- Dans « ce qui manque », « l'application du noyau par l'orchestrateur et le générateur » devient « l'application du noyau par le générateur, ses skills de ticket et ses kits (J3g) ».
- La ligne reste prouvée.

## 4. J3g : l'acceptable du générateur (esquisse ; son plan suivra J3f)

- D10 active : les skills de ticket portent le module `acceptable` de l'orchestrateur et son outil, recopiés, et les invariants de D13 ; leurs refus remontent dans le champ d'observation (principe réservé de D10), exportés par la section 6.1 étendue.
- Les trois kits du skill racine rejoignent le contrat SA8 :
  - manifeste `socle-acceptable.kit/1`, patch et empreinte, retour arrière préparé ;
  - confrontation par `verifier-kits` avant la remise ;
  - validation à l'empreinte, application déclarée et consignée.
- Le kit démo porte les commandes de lancement et les données de démonstration ; la fabrication de l'hôte l'applique sur l'environnement `demo`, et scenario-playwright le joue. La fabrication ne change pas.
- Décisions pour son plan : où se tient le refus d'un skill de ticket, la forme du patch de chaque kit, les captures de l'écran livré quand l'application ne se démarre plus hors d'un kit.

## 5. Versions (J3f)

socle-observation 1.7.0 ; orchestrateur-c7e 3.11.0, le noyau inclus ; generateur-skill-ticket 1.7.2 ; observatoire 1.8.1 ; `EVOLUTION.md` § 10.8 ; README, modes d'emploi de l'orchestrateur (installation, refus et réponses), du générateur et de l'observatoire, CHANGELOG, glossaire, transmissions.

## 6. Limites (J3f)

- La garde est un outil que la consigne appelle : une action que l'IA ne lui soumet pas lui échappe, l'hôte d'IA ne l'imposant pas. L'orchestrateur le déclare dans ses limites (SA6).
- Une intention se juge par l'IA avant d'être nommée à l'outil.
- Un secret se reconnaît au nom de son fichier, le seul motif du noyau.
- Un kit dev seulement : ni kit test ni kit démo pour l'orchestrateur ; un kit n'atteint que l'environnement dev, et la fabrication reste hors du dépôt.
- `socle-acceptable` inchangé ne cite pas encore l'orchestrateur parmi les producteurs de kits (SA8) : sa prochaine version le dira.
- Un seul sujet ratifie.
- Le générateur et ses skills de ticket n'appliquent pas encore le noyau (J3g).

## 7. Décisions à ratifier

| Id | Question | Options | Recommandé |
|---|---|---|---|
| G1 | Découpage | (a) deux jalons : J3f l'orchestrateur (D13), J3g le générateur (D10 : actions des skills de ticket et kits, kit démo compris) ; (b) deux jalons, coupés autrement : J3f les actions, de l'orchestrateur et des skills de ticket, J3g les kits ; (c) un seul jalon | (a) : chez le générateur, actions et kits se tiennent. Le kit démo porte `spring-boot:run` et des données SQL, que le noyau ne permet que dans un kit : activer les actions sans les kits casserait les captures de l'écran livré |
| G2 | Garde de l'orchestrateur | (a) l'outil `acceptable.mjs`, appelé par la consigne, qui vérifie l'épinglage, confronte et écrit la ligne du refus ; (b) la consigne seule, déclarée dans les limites, comme le prévoyait le module réservé | (a) : le noyau est lisible par machine ; l'outil rend la confrontation reproductible et testable, et la ligne du registre lisible par l'export |
| G3 | Kits de l'orchestrateur — ratifié (b) | (a) aucun en 3.11 : une entrée `horsKit` est refusée, l'action revient au développeur, l'écriture par les kits reste réservée (E7) ; (b) l'orchestrateur produit un kit dev pour ces actions, selon SA8 | (a) : l'orchestrateur écrit le code du projet ; les kits relèvent des systèmes qui atteignent un environnement, et le générateur porte déjà les manifestes (J3g) |
| G4 | Réponse à un refus | (a) une ligne de plus, qui cite la ligne du refus ; le refus sort dès sa ligne écrite ; (b) la décision de la ligne du refus, remplie par le développeur, exportée une fois décidée | (a) : une ligne exportée ne change plus (D12.INV-3), et un refus sans réponse doit sortir, comme pour le binôme |

## 8. Réalisation

PR n° 107, `socle-observation` 1.7.0, `orchestrateur-c7e` 3.11.0, `generateur-skill-ticket` 1.7.2, `observatoire` 1.8.1, en un commit (`4ca8297`), CI au vert. La ligne du couplage 3 d'`EVOLUTION.md`, section 10.8, gagne D13.INV-1 à D13.INV-4 et reste prouvée ; il y manque le générateur, ses skills de ticket et ses kits (J3g).

Points au-delà du plan, à ratifier par la fusion (neuf) : les précisions du kit dev (section 3.9) ; les outils dans le clone, et sans lui la garde par la consigne, aux mêmes listes, sans contrôle d'empreinte ni kit, déclarée au développeur ; l'étape 7 de l'installation au développeur, la configuration humaine par défaut (`GEMINI.md`, `.gemini/settings.json`, `.gemini/commands/`, `.git/info/exclude`, `.git/agent2prompt/`), la section 8 recopiée par une installation antérieure ; le module `acceptable` dans l'ordre de lecture, compté par la mesure du générateur, la section 8 hors de la commande des sections ; les entrées d'argument portées par un programme, la méthode limitée à `git` et à sa sous-commande ; la lecture d'une ligne de commande, lanceurs, mots réservés, `-c`, `eval` et substitutions, avec sa limite déclarée (script, alias, fonction, `ssh`, `watch`, `find -exec`) ; la dérogation jugée par règle, une règle qu'aucune entrée ne porte plus ne se dérogeant pas ; l'export, qui ne lit pas le bloc du projet ; les fins de ligne des patchs, en piège connu.

Vérifications : vérificateur sans erreur ; recettes au vert (orchestrateur 32 dont 9 nouveaux, observatoire 40 dont 1 nouveau, générateur 367 dont 1 nouveau, vérificateur 16, installateur 32) ; 95 mutations sur 95 relevées, après le renfort de la lecture des commandes et un cas d'interpréteur ; copie CRLF au vert, après la lecture du socle inclus en CRLF corrigée.
