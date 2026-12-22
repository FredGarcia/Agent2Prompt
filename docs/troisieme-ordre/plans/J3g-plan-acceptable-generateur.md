# J3g — L'acceptable partout, seconde moitié : le générateur — plan

> **Décisions d'entrée** : J3f fusionné (PR n° 107, `92c833c`) ; consignation n° 106 fusionnée (`9447671`), n° 108 ouverte. G1 (a), ratifié avec le plan de J3f : J3g active D10 du générateur, les actions des skills de ticket et les kits du skill racine ensemble, kit démo compris.
> **Comptes du dépôt lus avant ce plan** (`observatoire.mjs depot`) : 84 pull requests, délai médian 26 min ; 21 reprises ; 133 points hors plan ratifiés, médiane 8 ; 21 consignations, délai médian 2,1 h ; en attente : n° 107, jusqu'à la fusion de la n° 108. Lecture : J3f, pourtant détaillé d'avance, a compté neuf points hors plan. Six venaient de ce que le plan laissait à l'écriture du code : la place des outils, l'installation, la lecture des commandes, la dérogation jugée par règle, l'export sans le bloc, les fins de ligne. Ce plan fixe donc aussi d'avance la place et l'import des outils, les enregistrements du champ et leurs règles, la forme de chaque patch, les messages, la correspondance et l'exemple.
> **Base** : `main` à `92c833c`.
> **Statut** : H1, H2 et H3 ratifiés le 2026-11-29 selon les recommandations (a). H4 (b), contre la recommandation : les captures passent à l'environnement de démonstration, et scenario-playwright active sa D12 dans ce jalon. H5 à H7, que ce choix ouvre, ratifiés le même jour : H5 et H7 selon les recommandations (a) ; H6 (b), contre la recommandation : l'IA décrit les écarts entre chaque capture et son image, le développeur tranche.

## 1. Objet

Activer D10, réservée depuis 1.4.0 : le noyau commun (`socle-acceptable` 1.2.0) s'applique aux actions des skills de ticket et aux kits du skill racine. Après J3f, c'est le dernier système qui ne l'applique pas. La ligne 3 de la section 10.8 d'`EVOLUTION.md` y perd ce manque : « l'application du noyau par le générateur, ses skills de ticket et ses kits (J3g) ».

## 2. Ce qui existe

| Élément | État |
|---|---|
| Orchestrateur 3.11.0 (D13) | garde `outils/acceptable.mjs` : vérification de l'épinglage, confrontation, lecture des commandes, refus et réponses au registre des écarts ; kit dev `outils/kit.mjs`, registre des kits ; outils dans le clone |
| Bloc du projet | section 8 du fichier d'invariants, `orchestrateur.acceptable/1` : noyau épinglé par sa version et son empreinte, lieux, entrées du projet. Un seul acceptable par projet |
| Générateur 1.7.2 | D10 réservée (E5) ; les skills de ticket recopient la méthode de l'orchestrateur, sans les invariants de D9, D12 et D13 |
| Champ d'observation (D5) | `skill-ticket.observation/1`, ajout seul, chaîné ; types `action`, `retour`, `observation`, `ecart` ; `champ.mjs` seul l'écrit ; la vue s'en tire ; l'export le traduit (socle d'observation, section 6.1) |
| Kits du skill racine (D4) | trois recensements fermés `skill-ticket.kit/1` à la clôture, dev, test et démo, sans patch, retour arrière ni confrontation. Le kit démo porte `spring-boot:run` et des données SQL, que le noyau ne permet que dans un kit |
| Captures | la feuille front capture l'écran livré par l'outil de bout en bout du projet, sinon le développeur ; le recensement démo les cite, avec leur empreinte, à la clôture |
| Agent2Test (D27) | kit test : un patch de données et de leur nettoyage, pour l'environnement de test |
| scenario-playwright 1.6.8 | D12 réservée : le parcours du kit démo, captures comparées aux images de l'objectif ; restent à décider la forme du parcours et la comparaison. Import des fichiers `.feature` (D17), campagne, verdicts et copies d'écran (D22) existants |
| Fabrication de l'hôte | applique un patch et sait le défaire. Rien n'y change |

## 3. J3g : l'acceptable du générateur, version 1.8.0

### 3.1 Inclusion et épinglage

- `socle-acceptable` 1.2.0 passe de la référence à l'inclusion (`shared`). Le skill racine en porte une copie identique, `socle-acceptable/SKILL.md`, que lit la garde et qu'aucun contexte ne charge.
- L'arbre applique l'acceptable du projet : le bloc de la section 8 du fichier d'invariants, celui de l'orchestrateur. Le générateur n'a pas de bloc à lui.
- Sans ce bloc dans le projet, la génération est refusée et n'écrit rien : « le projet n'épingle pas le noyau : section 8 absente de docs/c7e/meso-contrats.md ; recopier la section 8 du modèle de l'orchestrateur 3.11 ».
- Les skills de ticket ne recopient toujours pas les invariants de D13 : l'arbre applique D10, au champ, et non le registre de l'orchestrateur.

### 3.2 La garde de l'arbre (H2)

**Partie commune.** La confrontation de l'orchestrateur passe, sans registre ni système, dans un module `outils/noyau.mjs` (orchestrateur-c7e 3.11.1, correctif, aucun comportement changé). Il porte la lecture du socle et du bloc, la vérification de l'épinglage et la lecture des commandes. Il porte aussi la confrontation, la forme et le contrôle d'un manifeste `socle-acceptable.kit/1`, et l'ordre des étapes d'un kit. `acceptable.mjs`, `kit.mjs` et `observation.mjs` de l'orchestrateur l'importent. Le skill racine en porte une copie identique (D4.INV-3).

**Outil de l'arbre.** `outils/acceptable.mjs` du générateur, livré tel quel dans la boîte à outils de la racine. Il importe sa copie voisine de `noyau.mjs` ; dans le dépôt, le module de l'orchestrateur, à sa place. Il dépose par `champ.mjs`, seul à écrire le champ (D5.INV-1).

| Commande | Qui la lance | Ce qu'elle fait |
|---|---|---|
| `verifier docs/demandes/<clé>` | chaque nœud, à son lancement | noyau inclus, à la version et à l'empreinte du bloc ; bloc fermé. « acceptable de l'arbre <clé> conforme : socle-acceptable 1.2.0, noyau e815cadf2308…, <n> entrée(s) du projet, <m> lieu(x) de l'arbre » ; un écart arrête le nœud : « acceptable non conforme : <écart> » |
| `confronter docs/demandes/<clé> --noeud <réf> [--commande "<ligne>"]… [--ecriture <chemin>]… [--intention <nom>]… [--lecon "<texte>"]…` | un nœud ou un agent, avant l'action | « acceptable : … », ou par action « REFUS  <sorte> <valeur> : refus <garde> : <objet> — <règles> ; enregistrement n° <n> déposé au champ » ; code 1 s'il y a un refus |
| `repondre docs/demandes/<clé> --vise <n> (--deroger \| --faux-refus) --nom <nom> --motif "<motif>"` | le développeur, jamais l'IA | le retour qui vise le refus (section 3.3) ; « NON_DEROGEABLE » comme l'orchestrateur |
| `kit docs/demandes/<clé> (--dev \| --demo) [--base <révision>]` | la racine, à la clôture | le kit, confronté, son manifeste, sa remise au champ (section 3.4) |
| `valider` et `declarer docs/demandes/<clé> --kit <manifeste> … --nom <nom>` | le développeur, jamais l'IA | validation à l'empreinte ; appliqué, échec ou retour arrière ; « KIT_MODIFIE » comme l'orchestrateur |

Codes de sortie : 0 ; 1 pour un refus, un acceptable non conforme, une réponse refusée, un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect.

**Lieux.** Ceux du bloc, et ceux de l'arbre, que la garde ajoute d'elle-même :
- `sources-du-systeme` : les skills installés de l'arbre, `.gemini/skills/ticket-<réf>/` pour chaque nœud ;
- `fiches` : les agents de ses sous-agents, `.gemini/agents/ticket-<clé>-<rôle>.md`.

**Moments, dans la consigne.**
1. Une feuille, avant de se présenter à la ratification : les commandes que son skill nomme et les fichiers de ses commits planifiés, en un appel.
2. Un agent de couche ou le rédacteur, avant toute commande ou écriture qui n'y était pas.
3. Avant d'écrire une entrée du relevé d'apprentissage ou une proposition au registre des concepts, comme leçon.
4. Avant chaque commit, sur ses fichiers.

Un nœud ne lance pas une action refusée. Il le dit au développeur, qui répond, ou passe par un kit.

### 3.3 Refus, réponses et étapes des kits, au champ (H1)

| Enregistrement | Requis | Déposé par |
|---|---|---|
| `refus` | `ancre` (le nœud qui agit), `garde` (`commandes`, `ecriture`, `perimetre`, `lecons`), `objet` (réduit à son nom), `regles` (celles du noyau en tête) | la garde, auteur `acceptable.mjs` |
| `retour`, nature `derogation` ou `faux-refus` | `vise` (le refus), `par` (le nom du développeur), `contenu` (son motif) | `repondre`, lancé par le développeur |
| `kit` | `etape` (`remis`, `validé`, `appliqué`, `échec`, `retour arrière`), `environnement` (`dev`, `demo`), `manifeste`, `empreinte` ; `par` pour une étape humaine | la garde, au nœud racine |

- Un refus a au plus une réponse. Une dérogation n'est admise que si chaque règle citée n'appartient qu'à des entrées du projet déclarées dérogeables, contrôle fait par `repondre` sur le bloc, comme l'orchestrateur. L'action passe alors une fois. Un faux refus laisse l'action refusée.
- `champ.mjs` contrôle ces enregistrements au dépôt et à la vérification : schéma fermé ; une réponse par refus ; aucune dérogation à un refus qui cite une règle du dépôt ; les étapes d'un kit dans leur ordre, la règle de `noyau.mjs`.
- Le format garde son nom, `skill-ticket.observation/1` : un champ d'un arbre antérieur reste valide, et aucun de ses nœuds ne dépose ces enregistrements.
- La vue les montre : un refus et sa réponse sur l'ancre de son nœud ; les étapes des kits sur le nœud racine.

### 3.4 Les kits du skill racine (H3)

| Kit | Patch | Confrontation | Manifeste |
|---|---|---|---|
| dev | les commits de l'arbre depuis leur base, par défaut le point de divergence avec la branche d'intégration, hors de `docs/c7e/` et du dossier des kits, comme le kit dev de l'orchestrateur | fichiers écrits ; noms et lignes ajoutées, aux motifs de secrets | `docs/demandes/<clé>/kits/dev-<nnn>.json`, environnement `dev` |
| démo | les données de démonstration des feuilles (`<feuille>/demo/*.sql`, commitées par elles) et leur nettoyage (`kits/demo/nettoyage.sql`, écrit par le rédacteur à la clôture) : un patch de données, comme le kit test d'Agent2Test. Sans nettoyage, pas de kit : « kit démo incomplet : <chemin> sans son nettoyage » | de même ; intention `ecrire-en-base`, `horsKit`, permise pour l'environnement `demo` seulement | `docs/demandes/<clé>/kits/demo-<nnn>.json`, environnement `demo` |

- Chaque manifeste est au format `socle-acceptable.kit/1` : `generateur-skill-ticket` à sa version, le noyau épinglé, `confrontation` `{ fichiers, commandes: 0 }`, `retourArriere` `{ prepare: true, verifie: false }`. Aucun kit ne porte de commande : son application est celle de la fabrication.
- Un kit refusé n'a pas de manifeste ; son refus va au champ.
- Le kit test reste celui d'Agent2Test, que la remise ouvre.
- Les trois recensements `skill-ticket.kit/1` restent, pour la remise à Agent2Test ; les commandes du recensement démo disent comment la fabrication lance la démo, et aucun nœud ne les lance.
- `verifier-kits.mjs` contrôle aussi, pour un arbre produit en 1.8.0 ou après, les deux manifestes et l'empreinte de leur patch.
- Les kits se produisent après le contrôle des recensements, et ne se commitent pas avant la campagne, comme eux.

### 3.5 Les captures de l'écran livré (H4 (b), ratifié)

- La feuille front ne capture plus l'écran livré : elle teste, son outil de bout en bout servant le front, l'API simulée. Elle analyse toujours l'image de l'objectif (`analyse-image.md`).
- Le recensement démo de la clôture cite, par scénario du parcours, son image de l'objectif, et `capture` à `null` : la capture se prend sur la démo. Le format garde son nom ; `verifier-kits.mjs` le contrôle ainsi pour un arbre produit en 1.8.0 ou après.
- Après l'application déclarée du kit démo, scenario-playwright joue le parcours sur l'environnement de démonstration et compare chaque capture à son image (section 3.6).

### 3.6 La démo jouée : scenario-playwright 1.7.0, D12

**Déroulé.**
1. La clôture remet les kits dev et démo (section 3.4). Le développeur les valide ; la fabrication les applique ; il le déclare.
2. Le développeur lance la démo : `node <scenario-playwright>/scripts/demo.mjs docs/demandes/<clé> --adresse <url de la démo>`, ou la commande `/scenario:demo` de son agent. Elle refuse tant que le dernier kit démo de l'arbre n'est pas appliqué au champ : « kit démo non appliqué : la démo ne se joue qu'après son application déclarée ».
3. Le parcours se prépare et se joue selon H5, chaque scénario avec une étape `capturer` nommée par lui.
4. La comparaison (H6 (b)) : pour chaque scénario qui a une image, l'agent de scenario-playwright décrit les écarts entre la capture et l'image, `demo.mjs decrire --scenario <id> --description "<texte>"`, marqué d'origine IA ; une page autonome montre la capture, l'image et la description ; puis le développeur juge, `demo.mjs juger --scenario <id> (--conforme | --ecart "<motif>") --nom <nom>`, après la description. Le tout s'écrit dans `docs/demandes/<clé>/kits/demo/comparaison.json`.
5. La racine, relancée, relève la comparaison au champ selon H7. Le développeur déclare ensuite le retour arrière du kit démo, son nettoyage.

**Format nouveau du générateur** (E3), `skill-ticket.demo/1`, fermé : la clé ; le manifeste et l'empreinte du kit démo appliqué ; le chemin du résultat de la campagne. Par scénario du parcours : son verdict de jeu (`conforme`, `non-conforme`, `bloque`), sa capture et son empreinte, son image de l'objectif ou `null`, la description des écarts par l'IA (`null` sans image), le jugement (`conforme` ou `ecart`, avec son motif) et le nom de qui juge. Le générateur le définit ; scenario-playwright, qui le produit, référence le générateur 1.8.0. Le générateur ne référence pas scenario-playwright : la consigne de la racine le nomme seulement.

**Décisions que H4 (b) ouvre**, les deux points que le module `demo` réservé laissait à décider, et le retour au champ :

| Id | Question | Options | Recommandé |
|---|---|---|---|
| H5 | La forme du parcours — ratifié (a) | (a) un texte de départ par scénario du parcours, importé du fichier Gherkin de l'arbre par l'import existant (D17), traduit et ratifié comme tout scénario, joués en campagne dans l'ordre du parcours (D22) ; (b) un seul texte de départ, écrit par la racine à la clôture, qui enchaîne les scénarios | (a) : l'import, la ratification et la campagne existent ; chaque capture reste attachée à son scénario et à son critère |
| H6 | La comparaison d'une capture à son image — ratifié (b) | (a) par l'œil du développeur : une page autonome montre chaque capture à côté de son image, et `demo.mjs juger --scenario <id> (--conforme \| --ecart "<motif>") --nom <nom>` écrit son jugement ; (b) par l'IA, qui décrit les écarts, le développeur tranchant de même ; (c) par une mesure d'image et un seuil | (a) : une image de l'objectif est une maquette, qu'aucune mesure de pixels ne rapproche d'un écran réel ; le développeur décide (règle globale du générateur) ; la recette reste déterministe |
| H7 | Le retour des résultats de la démo — ratifié (a) | (a) au champ : la racine dépose, par scénario, une observation d'ordre 1, conforme ou écart, preuve `rapport` (la comparaison), sur l'ancre du scénario ; un écart menace les critères qu'il soutient ; (b) la comparaison seule, que le développeur lit, le champ n'en gardant rien | (a) : le champ reste la mémoire de l'arbre ; la vue et l'export en rendent compte, sans enregistrement nouveau |

Un scénario sans image de l'objectif se joue et se capture : jugé conforme s'il est joué conforme, sans comparaison. Un scénario joué non conforme ou bloqué est un écart, quel que soit le jugement.

### 3.7 Export (D9 ; socle d'observation 1.8.0, section 6.1 étendue)

| Enregistrement | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| `refus` | `refus` | `OC1`, `N1` | la garde | `refus-` suivi de la garde | `agent:generateur-skill-ticket` | — |
| `retour`, `derogation` | `derogation` | `OC1`, `humain` | `derogation` | celui du refus | `developpeur` | `amendee`, et le numéro de l'enveloppe du refus |
| `retour`, `faux-refus` | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus | `developpeur` | `refusee`, de même |
| `kit`, `remis` | `observation` | `OC1`, `N1` | `remis` | `kit-dev` ou `kit-demo` | `agent:generateur-skill-ticket` | — |
| `kit`, `validé` | `decision` | `OC1`, `humain` | `validation` | celui de la remise | `developpeur` | `retenue`, et le numéro de l'enveloppe de la remise |
| `kit`, `appliqué`, `échec`, `retour arrière` | `observation` | `OC1`, `humain` | `applique`, `echec`, `retour-arriere` | celui de la remise | `developpeur` | — |

- Un refus : `invariant`, la première règle citée, préfixée, et `cible` `specification`. Une règle du projet reste dans l'instance : ni `invariant`, et `cible` `instance`. L'ancre est celle du nœud, comme ailleurs dans la section 6.1.
- Une étape de kit : l'ancre est le kit, l'empreinte salée de l'empreinte de son patch ; `cible` `instance`, sans `invariant` ni `profondeur`.
- L'objet refusé, le nom, le motif, le chemin d'un kit et l'empreinte de son patch ne sortent pas.
- Aucune valeur ajoutée aux listes fermées du socle.
- L'observatoire 1.9.0 compte les kits démo appliqués sans nettoyage déclaré, comme les kits test (D9.INV-1 étendu). Ses confrontations par règle comptent déjà tout système.

### 3.8 Invariants, critères, recette

- **D10.INV-1** : le skill racine porte le noyau inclus ; chaque nœud vérifie à son lancement, par la garde de l'arbre, l'épinglage du bloc du projet, et un écart l'arrête ; un projet sans ce bloc ne reçoit pas d'arbre.
- **D10.INV-2** : toute action à effet extérieur d'un nœud ou d'un agent de l'arbre se confronte, avant son exécution, au noyau, à la méthode et au projet, lieux de l'arbre compris ; un refus cite ses règles, celles du noyau en tête, se dépose au champ, et l'action ne s'exécute pas.
- **D10.INV-3** : seul le développeur répond à un refus, par un retour qui le vise : une dérogation sur des entrées du projet déclarées dérogeables, l'action passant une fois ; un faux refus, l'action restant refusée ; aucune règle du noyau ni de la méthode ne se déroge.
- **D10.INV-4** : les kits dev et démo du skill racine ne sont remis qu'après leur confrontation, avec leur manifeste `socle-acceptable.kit/1` à l'empreinte de leur patch ; seul le développeur les valide à cette empreinte et déclare leur application ; un patch modifié n'est plus le kit validé ; aucune IA n'applique un kit.
- Étendus : D4.INV-2, le recensement démo sans capture et la comparaison de la démo ; D5.INV-1, le schéma du champ ; D9.INV-1, ce que l'export traduit ; D2.INV-2, les invariants de D13 remplacés dans l'arbre par D10. E3 gagne `skill-ticket.demo/1` ; E5 devient actif. Critère nouveau P15 : la garde, ses refus, ses kits et la démo relevée, éprouvés sur l'exemple.
- scenario-playwright, **D12.INV-1** : la démo ne se joue qu'après l'application déclarée du kit démo, sur l'adresse que donne le développeur, chaque scénario du parcours ratifié avant d'être joué ; **D12.INV-2** : chaque scénario du parcours a sa capture ; une capture qui a son image reçoit la description des écarts par l'IA, puis le jugement du développeur, seul à trancher ; la comparaison suit le schéma fermé `skill-ticket.demo/1`, sans rien écrire d'autre dans le projet que son dossier de résultats et elle.
- Exemples :
  - les arbres ABCDE-3620 et ABCDE-3512 se régénèrent : modules `acceptable`, à la racine, et `garde`, aux autres nœuds et aux agents qui écrivent ; boîte à outils ; rapports de contexte ;
  - le projet résolu gagne, à la clôture, le nettoyage démo et les deux kits, patchs et manifestes, que la recette recalcule ; son recensement démo cite ses images sans capture ; ses captures de feuille passent dans la comparaison de la démo, `kits/demo/comparaison.json`. Son scénario de champ `resolution` s'allonge après la clôture : un refus de la racine, `spring-boot:run` pour la démo ; les remises des deux kits ; leur validation et leurs déclarations ; les observations de la démo ; le kit démo défait. Les enregistrements existants ne changent pas.
- Recette :
  - `tests/acceptable.test.mjs` du générateur : vérification, confrontation au champ, réponses, kits, validation, déclarations, « KIT_MODIFIE » ;
  - champ, vue, export, génération, contexte : les enregistrements nouveaux, la boîte à outils (`noyau.mjs` identique à sa source), les modules et l'ordre de lecture ;
  - orchestrateur : sa recette, inchangée, éprouve l'extraction ;
  - observatoire : un test sur l'export du générateur ;
  - scenario-playwright : la démo jouée contre l'application de démonstration de sa recette, l'arbre d'épreuve et son kit démo appliqué, les descriptions (fixées par la recette), la page de comparaison, les jugements et la comparaison écrite ; un jugement avant la description refusé ; le refus sans kit appliqué ;
  - mutations comme pour J3f ; copie CRLF.

### 3.9 Ce que J3g change ailleurs, et ce qu'il laisse

- **orchestrateur-c7e 3.11.1**, correctif : `outils/noyau.mjs` extrait d'`acceptable.mjs`, `kit.mjs` et `observation.mjs`, sans changement de comportement.
- **socle-observation 1.8.0** : section 6.1 étendue.
- **observatoire 1.9.0** : socle 1.8.0 inclus ; D9.INV-1 étendu aux kits démo.
- **scenario-playwright 1.7.0** : D12 active, module `demo` : `scripts/demo.mjs` (`preparer`, `jouer`, `decrire`, `comparer`, `juger`), commande `/scenario:demo` de son agent, qui décrit les écarts ; référence au générateur 1.8.0.
- **Inchangés** :
  - `socle-acceptable`, qu'un changement de version ferait réépingler partout ;
  - Agent2Dev, Agent2Test ;
  - la fabrication de l'hôte.

### 3.10 Viabilité (`EVOLUTION.md`, section 10.8, ligne 3)

- Preuves ajoutées : `generateur-skill-ticket:D10.INV-1` à `D10.INV-4`.
- « ce qui manque » perd « l'application du noyau par le générateur, ses skills de ticket et ses kits (J3g) ».
- La ligne reste prouvée ; la section 10.9 dit l'acceptable partout achevé.

## 4. Versions

generateur-skill-ticket 1.8.0 ; orchestrateur-c7e 3.11.1 ; socle-observation 1.8.0 ; observatoire 1.9.0 ; scenario-playwright 1.7.0 ; `EVOLUTION.md` § 10.8 et 10.9. Aussi : README, modes d'emploi du générateur (garde, réponses, kits, démo), de l'orchestrateur, de l'observatoire et de scenario-playwright, CHANGELOG, glossaire, transmissions.

## 5. Limites (J3g)

- La garde est un outil que la consigne appelle : une action qu'un nœud ne lui soumet pas lui échappe (SA6). Sa lecture des commandes est celle de l'orchestrateur, avec la même limite : un script, un alias, une fonction, `ssh`, `watch` ou `find -exec` lui échappent.
- Le kit démo est un patch de données : le code atteint l'environnement de démonstration par la fabrication, hors du kit.
- La démo se lance par le développeur, sur une adresse qu'il donne : aucun système ne la déclenche à l'application du kit. La connexion à la démo reste une étape à la main (scenario-playwright, D6).
- La description des écarts par l'IA aide le jugement, sans le remplacer : elle ne sort pas de l'instance, et la recette la fixe au lieu de l'éprouver.
- `socle-acceptable` 1.2.0, inchangé, ne cite ni le kit dev de l'orchestrateur ni ceux de l'arbre. Il dit encore au futur le kit démo du skill racine. Sa prochaine version le dira, avec le réépinglage.
- Un arbre produit avant 1.8.0 garde ses outils : la méthode recopiée, sans garde du noyau.
- Un seul sujet ratifie.

## 6. Ordre de travail

1. Extraction de `noyau.mjs` dans l'orchestrateur, sa recette inchangée au vert.
2. Champ, garde de l'arbre, kits, vue, export.
3. Fabrique : modules, consignes, boîte à outils, ordre de lecture.
4. scenario-playwright : module `demo`, script (`preparer`, `jouer`, `decrire`, `comparer`, `juger`), commande de l'agent, recette contre son application de démonstration.
5. Exemples régénérés, socle d'observation, observatoire, `EVOLUTION.md`, documentation.
6. Recettes, mutations, copie CRLF ; une pull request, un commit.

## 7. Décisions à ratifier

| Id | Question | Options | Recommandé |
|---|---|---|---|
| H1 | Où se tiennent les refus, les réponses et les étapes des kits de l'arbre — ratifié (a) | (a) au champ d'observation de l'arbre, exportés par le générateur (section 6.1 étendue) ; (b) au registre des écarts et au registre des kits du projet, comme l'orchestrateur, exportés par lui, à son nom, le champ n'en gardant rien | (a) : le champ est le journal et le médiateur de l'arbre ; le principe réservé de D10 le prévoyait ; l'observatoire compte chaque refus sous le système qui l'a fait |
| H2 | La garde de l'arbre — ratifié (a) | (a) la confrontation de l'orchestrateur, extraite en `noyau.mjs` (3.11.1) et recopiée à l'identique, avec un outil du générateur qui dépose au champ ; (b) la consigne seule, déclarée dans les limites ; (c) une garde propre au générateur, écrite à part | (a) : une seule lecture des commandes, éprouvée par la recette de J3f ; la boîte à outils recopie déjà ses scripts à l'identique |
| H3 | Les kits du skill racine — ratifié (a) | (a) deux kits au contrat : dev, les commits de l'arbre, comme l'orchestrateur ; démo, un patch des données et de leur nettoyage, comme Agent2Test ; le kit test reste celui d'Agent2Test ; (b) le kit démo seul, que le socle désigne ; (c) le kit démo avec le code de l'arbre | (a) : la forme du kit dev de l'orchestrateur, ratifiée en G3 (b), et celle du kit test d'Agent2Test ; aucune nouvelle forme de patch |
| H4 | Les captures de l'écran livré — ratifié (b) | (a) la feuille front capture toujours, le front servi pour ses tests et l'API simulée, le back dans un kit seulement ; (b) elles passent à l'environnement de démonstration, après l'application du kit démo, scenario-playwright activant sa D12 dans ce jalon ; (c) le développeur les fournit | (a) : la clôture garde son ordre, captures avant kits ; la démo jouée par scenario-playwright reste un jalon à elle |

H5 à H7 : section 3.6.

## 8. Réalisation

Pull request n° 109 (`2708f48`), un seul commit, ouverte le 30 novembre 2026 : `socle-observation` 1.8.0, `orchestrateur-c7e` 3.11.1, `generateur-skill-ticket` 1.8.0, `scenario-playwright` 1.7.0, `observatoire` 1.9.0.

- **Plan tenu** : H1 à H7 tels que ratifiés, H4 (b) et H6 (b) compris. La garde de l'arbre, `acceptable.mjs`, et le noyau commun, `noyau.mjs`, copie identique de l'orchestrateur 3.11.1, sont livrés dans le skill racine ; les kits dev et démo au contrat ; la comparaison `skill-ticket.demo/1`, écrite par `demo.mjs` de scenario-playwright, relevée au champ par `champ.mjs relever-demo`.
- **Viabilité** : la ligne 3 de la section 10.8 gagne `generateur-skill-ticket:D10.INV-1` à `D10.INV-4` (32 preuves testées en tout) ; il n'y manque plus que des données réelles.
- **Recettes** : générateur 397 tests (30 nouveaux), observatoire 41 (1), orchestrateur 32 (inchangée), outils 48 ; scenario-playwright 44 scénarios, 618 contrôles, R44 13 sur 13 ; sur ce poste, seize contrôles de téléchargement échouent comme sur la 1.6.8 publiée (Chrome for Testing 153), la CI tranche.
- **Mutations** : 55 sur 55 pour le jalon, après six tests ou cas ajoutés pour 19 survivantes du premier passage ; vingt-deux défauts M191 à M212 de scenario-playwright, tous relevés par R44.
- **Croisement** : la comparaison écrite par R44 passe le schéma fermé du générateur, sans écart (contrôle manuel, déclaré dans la pull request).
- **Hors plan, à ratifier** : douze points, listés dans la pull request.
