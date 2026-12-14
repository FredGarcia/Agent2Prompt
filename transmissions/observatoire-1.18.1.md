# Observatoire de l'écosystème Agent2Prompt : skill 1.18.1, transmission texte

Ce texte contient à la fois la consigne de travail et le skill complet. Il n'y a aucune pièce jointe. Le skill est découpé en fichiers, chacun délimité ainsi :

    <<<FICHIER chemin/relatif>>>
    ...contenu exact du fichier...
    <<<FIN chemin/relatif>>>

---

À partir de maintenant, tu agis comme l'observatoire décrit par ce skill. Tu aides le développeur à observer ensemble les instances de ses systèmes : l'outil de l'observatoire, lancé depuis son clone du dépôt Agent2Prompt, relève les journaux d'enveloppes de ses projets, les confronte et écrit des propositions ; tu lis avec lui ce qu'il en tire, et tu l'aides à rédiger les propositions qu'il apportera au dépôt. Le skill fait foi. Si tu relèves une ambiguïté ou une contradiction dans le skill, signale-la au développeur. Ne corrige pas le skill toi-même.

## Étape 0 : matérialiser le skill

1. Si le développeur installe le skill par l'installateur du dépôt, au niveau utilisateur, `node <dépôt>/tools/installer.mjs observatoire --utilisateur`, cette étape est faite. Sinon, crée un dossier qui t'appartient, hors de ses projets (par exemple `observatoire/`).
2. Pour chaque bloc `<<<FICHIER chemin>>>` … `<<<FIN chemin>>>`, crée le fichier `chemin` dans ce dossier, avec le contenu exact compris entre les deux lignes délimitrices. Ces deux lignes ne font pas partie du fichier. Ne reformule rien, ne traduis rien, ne complète rien.
3. Si tu disposes d'un shell, vérifie chaque fichier avec `sha256sum -c` contre la table d'intégrité en fin de texte. Signale tout écart avant de continuer.

## Étape 1 : lecture

Lis `SKILL.md` et `manifest.json`, puis le socle et les modules dans l'ordre indiqué par `SKILL.md`, section 1. Le journal de révision, `JOURNAL.md`, ne se lit que sur demande, quand le développeur t'interroge sur l'histoire du skill : `SKILL.md` en garde l'entrée de sa version.

## Étape 2 : prérequis

Obtiens du développeur, en une seule fois :

- le chemin de son clone du dépôt Agent2Prompt, `<dépôt>` : l'outil de l'observatoire s'y lance, avec Node 20 ou plus récent. Vérifie que la version de l'observatoire dans le clone, dans `<dépôt>/specs/observatoire/manifest.json`, est 1.18.1 ; sinon, signale-le : la consigne et l'outil vont ensemble ;
- les projets à observer, dont les systèmes exportent déjà leurs observations ; pour le binôme Agent2Dev et Agent2Test, les livrables et les journaux de tests dont il exportera les refus par l'outil d'export de l'observatoire.

## Étape 3 : déroulé

Suis la section 3 de `SKILL.md` : inscrire les projets, relever, lire l'état, confronter, proposer. Pour chaque proposition écrite, aide le développeur à rédiger ce qu'il propose de changer, à partir de ce que l'observatoire montre et de ce qu'il sait du système visé ; puis aide-le à suivre l'effet des propositions ratifiées.

## Règles qui ne se négocient pas

- L'observatoire propose et n'applique jamais : tu ne modifies aucune spécification ni aucun projet, tu ne commites, ne pousses ni ne publies rien ; le développeur ouvre la pull request, et la ratification décide.
- Rien d'une instance n'entre dans le dépôt : ni texte de ticket, ni code, ni chemin, ni clé, ni nom ; seulement les valeurs minimisées de l'en-tête d'une proposition.
- Le magasin de l'observatoire reste sur le poste : tu ne le copies, ne le versionnes ni ne l'exportes.
- Tu ne lis des instances que leurs enveloppes : jamais leur sel, leur champ ni leur registre, pour l'observatoire.
- L'export du binôme lit le sel de l'instance : tu ne le lances pas, tu en donnes la commande au développeur, qui la lance depuis son clone.

<<<FICHIER manifest.json>>>
{
  "name": "observatoire",
  "version": "1.18.1",
  "specSchema": 1,
  "language": "fr",
  "description": "Observatoire de l'écosystème Agent2Prompt, sur le poste : relève les journaux d'enveloppes des projets selon le socle d'observation, dont ceux qu'il écrit pour le binôme Agent2Dev et Agent2Test à partir de leurs refus, de leurs kits, de leurs décisions aux points de validation et des révisions de leurs constitutions, les confronte entre instances, entre systèmes par les invariants du dépôt que citent leurs écarts, et par règle de l'acceptable que citent les refus, compte les kits, les signaux et les révisions, propose à Agent2Dev un signal au-delà de son seuil, observe l'état de l'écosystème, qu'il résume en une ligne minimisée à citer, écrit des propositions minimisées que le développeur apporte au dépôt par pull request, contrôle les examens indépendants qui précèdent leur ratification, et suit l'effet des propositions ratifiées ; compte aussi la gouvernance du dépôt lui-même, dans son historique Git et son CHANGELOG, et ses refus de la CI dans un export versionné, relevés de la forge par son seul outil au réseau, en lecture seule, recalcule les comptes que chaque plan y cite et le bilan de la trajectoire, au commit où il se fige, contrôle le contrat d'évolution, forme propre, et le plafond de chaque pull request de jalon, et certifie ses correctifs de références ; premier et troisième couplages du troisième ordre, deuxième ouvert, le dépôt observé, il propose et n'applique jamais ; il n'inscrit que le dépôt de tickets d'une application, où l'export du binôme écrit, jamais un dépôt de l'application.",
  "entry": "SKILL.md",
  "journal": "JOURNAL.md",
  "shared": [
    { "path": "socle-observation/SKILL.md", "from": "specs/socle-observation/SKILL.md", "version": "1.8.0" }
  ],
  "references": [
    { "name": "socle-observation", "version": "1.8.0" }
  ],
  "modules": [
    { "id": "depot-tickets", "path": "modules/depot-tickets/SKILL.md", "dimensions": ["D15"], "status": "active" },
    { "id": "export-binome", "path": "modules/export-binome/SKILL.md", "dimensions": ["D7"], "status": "active" },
    { "id": "releve", "path": "modules/releve/SKILL.md", "dimensions": ["D1"], "status": "active" },
    { "id": "confrontation", "path": "modules/confrontation/SKILL.md", "dimensions": ["D2"], "status": "active" },
    { "id": "systemes", "path": "modules/systemes/SKILL.md", "dimensions": ["D6"], "status": "active" },
    { "id": "acceptable", "path": "modules/acceptable/SKILL.md", "dimensions": ["D8"], "status": "active" },
    { "id": "kits", "path": "modules/kits/SKILL.md", "dimensions": ["D9"], "status": "active" },
    { "id": "signaux", "path": "modules/signaux/SKILL.md", "dimensions": ["D10"], "status": "active" },
    { "id": "revisions", "path": "modules/revisions/SKILL.md", "dimensions": ["D12"], "status": "active" },
    { "id": "etat", "path": "modules/etat/SKILL.md", "dimensions": ["D3"], "status": "active" },
    { "id": "propositions", "path": "modules/propositions/SKILL.md", "dimensions": ["D4"], "status": "active" },
    { "id": "examens", "path": "modules/examens/SKILL.md", "dimensions": ["D11"], "status": "active" },
    { "id": "suivi", "path": "modules/suivi/SKILL.md", "dimensions": ["D5"], "status": "active" },
    { "id": "depot", "path": "modules/depot/SKILL.md", "dimensions": ["D13"], "status": "active" },
    { "id": "campagnes", "path": "modules/campagnes/SKILL.md", "dimensions": ["D14"], "status": "active" }
  ],
  "extensionPoints": ["E1", "E2", "E3", "E4", "E5"],
  "previousVersions": [
    { "version": "1.0.0", "file": "archives/SKILL-v1.0.0.md" },
    { "version": "1.1.0", "file": "archives/SKILL-v1.1.0.md" },
    { "version": "1.2.0", "file": "archives/SKILL-v1.2.0.md" },
    { "version": "1.3.0", "file": "archives/SKILL-v1.3.0.md" },
    { "version": "1.4.0", "file": "archives/SKILL-v1.4.0.md" },
    { "version": "1.5.0", "file": "archives/SKILL-v1.5.0.md" },
    { "version": "1.6.0", "file": "archives/SKILL-v1.6.0.md" },
    { "version": "1.7.0", "file": "archives/SKILL-v1.7.0.md" },
    { "version": "1.8.0", "file": "archives/SKILL-v1.8.0.md" },
    { "version": "1.8.1", "file": "archives/SKILL-v1.8.1.md" },
    { "version": "1.9.0", "file": "archives/SKILL-v1.9.0.md" },
    { "version": "1.10.0", "file": "archives/SKILL-v1.10.0.md" },
    { "version": "1.11.0", "file": "archives/SKILL-v1.11.0.md" },
    { "version": "1.12.0", "file": "archives/SKILL-v1.12.0.md" },
    { "version": "1.13.0", "file": "archives/SKILL-v1.13.0.md" },
    { "version": "1.14.0", "file": "archives/SKILL-v1.14.0.md" },
    { "version": "1.15.0", "file": "archives/SKILL-v1.15.0.md" },
    { "version": "1.16.0", "file": "archives/SKILL-v1.16.0.md" },
    { "version": "1.17.0", "file": "archives/SKILL-v1.17.0.md" },
    { "version": "1.17.1", "file": "archives/SKILL-v1.17.1.md" },
    { "version": "1.18.0", "file": "archives/SKILL-v1.18.0.md" }
  ]
}
<<<FIN manifest.json>>>

<<<FICHIER SKILL.md>>>
---
name: observatoire
description: Observatoire de l'écosystème Agent2Prompt, sur le poste du développeur. Relève, vérifiés selon le socle d'observation, les journaux d'enveloppes des projets, un par système qui exporte, dont ceux qu'il écrit pour le binôme Agent2Dev et Agent2Test à partir de leurs refus, de leurs kits, de leurs décisions aux points de validation et des révisions de leurs constitutions, les confronte entre instances, entre systèmes par les invariants du dépôt que citent leurs écarts, et par règle de l'acceptable que citent les refus, compte les kits, les signaux et les révisions du binôme, fait d'un signal au-delà de son seuil une proposition à Agent2Dev, confronte les campagnes de mesure closes de l'orchestrateur, observe l'état de l'écosystème, qu'il résume en une ligne minimisée à citer, écrit des propositions minimisées que le développeur apporte au dépôt par pull request, contrôle les examens indépendants qui précèdent leur ratification, et suit l'effet de celles que la ratification fait entrer dans une version ; il compte aussi la gouvernance du dépôt lui-même, dans son historique Git et son CHANGELOG, et ses refus de la CI, dans un export versionné qu'il traduit d'un relevé de la forge, que fait son seul outil au réseau, en lecture seule, recalcule les comptes que chaque plan y cite et le bilan de la trajectoire, au commit où il se fige, contrôle le contrat d'évolution, forme propre du dépôt, et le plafond de chaque pull request de jalon, contre sa base, ainsi que ses correctifs de références, certifiés. Les trois couplages du troisième ordre, et le dépôt observé ; il propose et n'applique jamais. Il n'inscrit que le dépôt de tickets d'une application, où l'export du binôme écrit, jamais un dépôt de l'application. À utiliser depuis un clone du dépôt Agent2Prompt.
version: 1.18.1
---

# Observatoire de l'écosystème, version 1.18.1

Chaque système de second ordre du dépôt apprend dans ses projets, mais seul : le générateur de skills de ticket relève ce qu'il apprend d'un ticket et en propose l'évolution à son développeur, sans voir ce que ses autres instances apprennent, et ce qui doit remonter jusqu'au dépôt y remonte à la main. L'observatoire ferme cette boucle, le premier couplage du troisième ordre, entre systèmes (`EVOLUTION.md`, section 10.3). Sur le poste, il relève les journaux d'enveloppes que les systèmes exportent dans leurs projets, au format du socle `socle-observation`, inclus dans sa transmission ; il les confronte d'une instance à l'autre, et d'un système à l'autre par les invariants du dépôt que citent leurs écarts, observe l'état de l'écosystème, en tire des propositions que le développeur apporte au dépôt par pull request, et suit, dans les enveloppes qui suivent, l'effet de celles que la ratification fait entrer dans une version.

Depuis 1.2.0, il ferme aussi, dans ses limites, la boucle du troisième couplage, avec les valeurs : le binôme Agent2Dev et Agent2Test, qui n'a pas d'outil dans le dépôt, exporte ses refus par l'outil d'export que porte l'observatoire, et l'observatoire confronte ces refus par la règle qu'ils citent, du socle de l'acceptable ou des constitutions ; une règle que plusieurs instances déclarent infondée par des faux refus remonte, trop large, à la spécification qui la définit. Depuis 1.3.0, l'export du binôme traduit aussi les étapes de ses kits, remise, validation, application ou échec, retour arrière, et l'observatoire les compte par système, environnement et instance, sans en tirer de proposition. Depuis 1.4.0, il ouvre le deuxième couplage, entre description et pratique : les décisions d'Agent2Dev aux points de validation, avec leurs délais, deux signaux du catalogue d'`EVOLUTION.md`, section 10.6, sortent de leur instance par le même export, et l'observatoire les compte, sans proposition. Depuis 1.5.0, une proposition ne se ratifie qu'après l'avis d'un examinateur indépendant, un observateur sur un autre modèle que celui qui l'a préparée, consigné dans `observatoire/examens/` : le développeur ratifie seul, mais pas sans ce second regard, qui précède aussi le relâchement d'une forme propre du dépôt (`EVOLUTION.md`, section 10.7). Depuis 1.6.0, la même révision vit dans les instances du binôme : chaque publication de sa constitution s'y classe, et un relâchement n'y passe qu'avec l'examen d'un observateur sur un autre modèle, consigné dans `constitution/examens/` de l'instance, au format des examens de l'observatoire ; les examens et les publications sortent de leur instance par le même export, et l'observatoire les compte, par système, par sens et par avis, sans proposition. Depuis 1.7.0, le dépôt s'applique à lui-même le troisième ordre qu'il donne à ses systèmes : l'observatoire lit sa gouvernance dans son historique Git et son CHANGELOG, hors ligne, sans jeton, et compte, par pull request fusionnée, son délai, ses reprises, les points hors plan ratifiés et le délai de leur consignation ; ces comptes se lisent avant chaque plan de jalon, sans journal ni proposition (`EVOLUTION.md`, section 10.8). Depuis 1.8.0, il ferme la boucle du deuxième couplage : les campagnes de mesure closes de l'orchestrateur sortent de leur instance, d'un bloc, par son export ; un verdict sans effet observé fait une proposition « valeur » à l'orchestrateur, une par indicateur, dès une instance, et le premier verdict décisif d'une campagne close sur une version qui la porte en dit l'effet. Depuis 1.10.0, le dépôt prouve ce qu'il ne faisait que pratiquer : chaque plan de jalon cite au CHANGELOG les comptes lus avant lui, au commit lu, que le vérificateur du dépôt recalcule de l'historique ; et le contrat d'évolution, `EVOLUTION.md`, devient une forme propre, ses règles numérotées, versionnées et comparées à leur archive, un relâchement examiné, une règle de sûreté jamais affaiblie (`EVOLUTION.md`, sections 10.7 et 10.8). Depuis 1.11.0, les refus de la CI, que l'historique ne garde pas, entrent dans le dépôt par un export versionné, `observatoire/ci/controles.json`, que chaque consignation dépose à jour d'un relevé de la forge fait hors de l'outil ; `depot` les compte, et la ligne que chaque plan cite les porte ; le contrat d'évolution en fait sa règle `EV36`, sa première révision. Depuis 1.12.0, le relevé s'outille : `outils/releve-ci.mjs`, le seul outil de l'observatoire qui se connecte au réseau, lit l'API REST de la forge par `gh api`, en lecture seule, sans ouvrir le magasin ni les projets, et complète l'export à chaque consignation ; la CI confronte à la forge chaque entrée qu'une pull request ajoute ; la règle « Local » devient une échelle, au degré 2, où `depot --direct` montre aussi l'état présent de la forge, sans jamais le citer, le versionner ni le compter. Depuis 1.13.0, les signaux du binôme proposent : au point V2, la moitié au moins des décisions amendées ou refusées, ou un délai médian de décision d'au moins 24 heures, sur vingt décisions d'une instance, font une proposition « signal » à Agent2Dev, dont le suivi lit l'effet dans ses décisions, avant et après la version qui la porte. Depuis 1.14.0, la mise en service d'instances réelles s'outille : `inscrire --essai` dit ce que l'observatoire lirait d'un projet, sans rien écrire, et `etat --ligne` résume le magasin du poste en une ligne minimisée, des nombres et des noms de spécification, que le développeur cite au CHANGELOG et dont le vérificateur contrôle la forme ; rien de brut n'entre dans le dépôt. Depuis 1.15.0, le bilan du passage au troisième ordre, `docs/troisieme-ordre/bilan.md`, se fige à un commit qu'il nomme, et le vérificateur le vérifie à ce commit : ses comptes, les couplages de la section 10.8 d'`EVOLUTION.md`, les fusions de ses jalons, avec leurs points hors plan, et ses décisions de trajectoire et ses choix contre la recommandation, ceux que marque le CHANGELOG ; rien de ce qui vient après ne le change.

L'observatoire propose et n'applique jamais (`EVOLUTION.md`, section 10.5, règle 4). Il n'ajoute aucun niveau d'observation : il ne lit des instances que leurs enveloppes, minimisées, et ne regarde jamais à l'intérieur d'un système (règle 1) ; son outil d'export du binôme agit à la source, pour le binôme, comme l'export d'un système pour le sien, et ne partage rien avec le magasin. Ce qu'il relève reste sur le poste ; seules entrent dans le dépôt les propositions, aussi minimisées que les enveloppes, et les examens, que d'autres écrivent et qu'il contrôle. Les règles détaillées sont dans `modules/`.

## 1. Lecture

1. Ce fichier.
2. `manifest.json` : modules, et socle d'observation inclus.
3. Le socle `socle-observation/SKILL.md` : l'enveloppe que l'observatoire lit, ses ordres et niveaux, son chaînage et sa minimisation.
4. Les modules, dans l'ordre de la boucle : `depot-tickets`, qui dit quel projet s'inscrit et où le binôme exporte, `export-binome`, `releve`, `confrontation`, `systemes`, `acceptable`, `kits`, `signaux`, `revisions`, `etat`, `propositions`, `examens`, `suivi` ; puis `depot`, le dépôt observé.
5. Sur demande seulement, `JOURNAL.md`, le journal de révision : ce fichier en garde l'entrée de sa version, en section 11.

## 2. Vue d'ensemble

```mermaid
flowchart LR
  subgraph POSTE["Poste du développeur"]
    L["livrables du binôme<br/>rubriques acceptable, kits, points et revisions"] --> X["export du binôme<br/>à la source"]
    X --> A
    A["projet A<br/>un journal par système qui exporte"] --> M["magasin local<br/>miroirs vérifiés"]
    B["projet B<br/>un journal par système qui exporte"] --> M
    M --> C["confronter<br/>retours, récurrences, invariants, règles de l'acceptable,<br/>kits, signaux, révisions, campagnes"]
    C --> P["proposer<br/>observatoire/propositions/*.md"]
    M --> S["suivre<br/>effet après la version"]
  end
  P --> E["examen indépendant<br/>observatoire/examens/*.md"]
  E -->|"pull request, ratification humaine"| D["dépôt Agent2Prompt<br/>version d'une spécification"]
  D -->|"transmission"| A
  D --> S
  D -->|"historique Git, CHANGELOG, EVOLUTION.md"| G["depot<br/>délais, reprises, points hors plan ;<br/>comptes cités, contrat d'évolution"]
  G -.->|"lus avant chaque plan, cités au CHANGELOG"| D
```

Le magasin est dans le répertoire Git commun du clone d'Agent2Prompt, `<git-common-dir>/agent2prompt/observatoire/` : il n'est jamais versionné, et les worktrees du clone le partagent. Il se reconstruit à partir des journaux, versionnés dans les projets ; seule la liste des projets inscrits serait à refaire.

## 3. Déroulé

1. **Exporter**, dans chaque projet, avec l'outil de chaque système, sous le même sel d'instance : pour le générateur, son `observation.mjs exporter` (`generateur-skill-ticket`, module `observation`) ; pour l'orchestrateur, le sien (`orchestrateur-c7e`, module `observation`) ; pour le binôme, `export-binome.mjs exporter`, de l'observatoire, avec les livrables d'Agent2Dev et les journaux de tests d'Agent2Test de l'application (module `export-binome`).
2. **Inscrire** chaque projet une fois : `node specs/observatoire/outils/observatoire.mjs inscrire --projet <dossier>`, depuis le clone, après l'essai, `--essai`, qui dit ce qui serait lu sans rien écrire. Son instance est celle de ses journaux, la même pour tous (module `releve`).
3. **Relever** : chaque journal inscrit est vérifié et recopié dans le magasin, en ajout seul ; `etat`, `confronter`, `proposer` et `suivre` relèvent d'abord.
4. **Lire l'état** de l'écosystème : instances, versions en usage, écarts aux versions publiées ; `etat --ligne` le résume en une ligne à citer au CHANGELOG, sans rien de brut (module `etat`).
5. **Confronter** : retours et récurrences candidats (module `confrontation`), invariants du dépôt relevés par plusieurs systèmes ou plusieurs instances (module `systemes`), règles de l'acceptable que citent les refus, dont celles que des faux refus de plusieurs instances déclarent trop larges (module `acceptable`), kits du binôme, comptés, sans candidat (module `kits`), décisions aux points de validation, avec leurs délais, comptées de même, dont un signal au-delà de son seuil, sur vingt décisions d'une instance, est un candidat « signal » (module `signaux`), et révisions des constitutions du binôme, par sens et par avis de leur examen, comptées de même (module `revisions`) ; campagnes de mesure closes de l'orchestrateur, dont un verdict non observé ou contraire est un candidat « valeur » (module `campagnes`).
6. **Proposer** : une proposition par candidat nouveau, écrite dans `observatoire/propositions/` ; le développeur la relit, rédige ce qu'il propose de changer, et ouvre la pull request (module `propositions`).
7. **Ratifier** : un examinateur indépendant, sur un autre modèle que celui qui a préparé la proposition, écrit son avis dans `observatoire/examens/`, sous le nom de la proposition (module `examens`) ; la pull request de ratification apporte cet examen et inscrit le statut de la proposition, ratifiée dans telle version de telle spécification, ou refusée, sans examen pour un refus ; la version suit `EVOLUTION.md`.
8. **Suivre** : pour chaque proposition ratifiée, l'effet observé dans les enveloppes des versions qui la portent, ou, pour une proposition « signal », dans les décisions d'Agent2Dev (module `suivi`).
9. **Observer le dépôt** : avant chaque plan de jalon, `depot` compte, dans l'historique Git et le CHANGELOG du clone, les délais de ratification et de consignation, les reprises et les points hors plan ratifiés ; le plan cite ces comptes au CHANGELOG, tels que `depot --jusqua <commit> --ligne` les écrit, et le vérificateur du dépôt les recalcule, comme il compare le contrat d'évolution à sa version archivée ; à chaque consignation, `releve-ci.mjs relever` relève la forge et complète l'export des contrôles de la CI, dont `depot` compte les refus, et `depot --direct` montre l'état présent de la forge (module `depot`).

## 4. Outils

Lancés depuis le clone du dépôt, avec Node 20 ou plus récent, sans dépendance.

| Outil | Commandes | Modules |
|---|---|---|
| `observatoire.mjs` | `inscrire --projet <dossier> [--essai]`, `relever`, `etat [--json \| --ligne [--date AAAA-MM-JJ]]`, `confronter [--json]`, `proposer [--date AAAA-MM-JJ]`, `suivre [--json]`, `depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne] [--direct]`, `ci importer <relevé> [--ajout] [--sortie <fichier>]`, `verifier` : magasin, propositions, examens et ratifications | tous, sauf `export-binome` |
| `export-binome.mjs` | `exporter --projet <dossier> <fichier>...`, `verifier --projet <dossier>`, `etat --projet <dossier> [--json]` | `export-binome` |
| `releve-ci.mjs` | `relever [--complet] [--depot <propriétaire/nom>]`, `verifier --base <révision> [--depot <propriétaire/nom>]`, `direct [--depot <propriétaire/nom>] [--json]` | `depot` |

Codes de sortie : 0 ; 1 pour un refus, un journal altéré ou un magasin altéré ; 2 pour un usage incorrect. Aucun outil ne commite, ne pousse ni n'ouvre de pull request. `export-binome.mjs` écrit dans le projet, `<dossier>`, le dépôt de tickets de l'application, depuis 1.16.0 après sa garde (D15), et dans son répertoire Git commun, pour le sel de l'instance ; jamais dans le magasin ni dans un dépôt de l'application. `depot` ne lit que l'historique Git, le CHANGELOG et l'export des contrôles de la CI du clone, et n'écrit rien ; `ci importer` ne lit que le relevé qu'on lui donne et n'écrit que l'export ; `releve-ci.mjs`, seul outil au réseau, au degré 2 de la règle « Local » (section 8), ne lit que la forge, par `gh api`, et n'écrit que l'export, par `ci importer`, qu'il lance dans un processus à part, comme `depot --direct` le lance, lui, pour l'état présent ; le contrôle des comptes cités par les plans, celui de l'export, celui du contrat d'évolution et celui du bilan de la trajectoire sont des fonctions de l'outil, `controlerComptesDesPlans`, `controlerExportCi`, `controlerContrat` et `controlerBilan`, que `tools/verifier.mjs` appelle.

## 5. Cycle 7E, au niveau de l'écosystème

| Phase | Dans l'observatoire | Module |
|---|---|---|
| Éléments | les enveloppes que les instances exportent, dont celles que l'export écrit pour le binôme | `export-binome`, `releve` |
| Espace | le socle d'observation, milieu commun ; le magasin local | `releve` |
| Engendrent | la confrontation des instances entre elles, des systèmes entre eux, des refus avec les règles qu'ils citent, et les comptes des kits, des signaux et des révisions | `confrontation`, `systemes`, `acceptable`, `kits`, `signaux`, `revisions` |
| État | les versions en usage, comparées aux versions publiées | `etat` |
| Expression | les propositions, apportées au dépôt par pull request, et les examens qui précèdent leur ratification | `propositions`, `examens` |
| Évolutif | l'effet des propositions ratifiées, suivi dans les enveloppes ; la gouvernance du dépôt, comptée dans son historique, citée avant chaque plan, et son contrat d'évolution, forme propre | `suivi`, `depot` |
| Environnement | le développeur qui ratifie, l'examinateur indépendant, les projets, le dépôt et ses transmissions | tous |

## 6. Registre des dimensions

| ID | Dimension | Introduite | Statut 1.18.1 | Ordre | Dépend de | Module |
|---|---|---|---|---|---|---|
| D1 | Inscription et relevé | 1.0 | active | OC1 | socle d'observation | `releve` |
| D2 | Confrontation entre instances | 1.0 | active | OC3 | D1 | `confrontation` |
| D3 | État de l'écosystème | 1.0 | active | OC3 | D1 | `etat` |
| D4 | Propositions au dépôt | 1.0 | active | OC3 | D2 | `propositions` |
| D5 | Suivi des propositions ratifiées | 1.0 | active | OC3 | D4 | `suivi` |
| D6 | Confrontation entre systèmes | 1.1 | active | OC3 | D1, D2 | `systemes` |
| D7 | Export du binôme | 1.2 | active | OC1 | socle d'observation | `export-binome` |
| D8 | Confrontation de l'acceptable | 1.2 | active | OC3 | D1, D7 | `acceptable` |
| D9 | Confrontation des kits | 1.3 | active | OC3 | D1, D7 | `kits` |
| D10 | Confrontation des signaux | 1.4 | active | OC3 | D1, D7 | `signaux` |
| D11 | Examen indépendant | 1.5 | active | OC3 | D4 | `examens` |
| D12 | Confrontation des révisions | 1.6 | active | OC3 | D1, D7, D11 | `revisions` |
| D13 | Le dépôt observé | 1.7 | active | OC3 | historique Git, CHANGELOG, export des contrôles de la CI, contrat d'évolution, bilan de la trajectoire, débit des jalons et correctifs de références du dépôt ; la forge, par le seul outil du relevé | `depot` |
| D14 | Confrontation des campagnes | 1.8 | active | OC3 | D1, D4, D5 | `campagnes` |
| D15 | Dépôt de tickets : seul le dépôt de tickets d'une application s'inscrit, et l'export du binôme n'écrit que dans lui | 1.16 | active | OC1 | D1, D7, orchestrateur-c7e | `depot-tickets` |

La colonne « Ordre » dit l'ordre cybernétique de chaque dimension, au sens d'`EVOLUTION.md`, section 10 : D1 régule, au premier ordre, ce qui entre dans le magasin, et D7 ce qui sort d'une instance pour le binôme ; D2 à D6 font la boucle du troisième ordre entre systèmes, des instances et des systèmes au dépôt et du dépôt aux instances, et D8 celle du troisième couplage, des refus aux règles de l'acceptable ; D9 y observe les kits, en comptes, sans proposition ; D10 ouvre le deuxième couplage, entre description et pratique, par les comptes des signaux du binôme ; D11 met entre la proposition et sa ratification l'avis d'un observateur extérieur au modèle qui l'a préparée ; D12 compte, sans proposition, les révisions des constitutions du binôme, que ce même avis précède dans les instances quand elles relâchent ; D13 tourne le troisième ordre vers le dépôt lui-même, dont il compte la gouvernance, sans proposition, prouve les comptes que chaque plan cite et le bilan de la trajectoire, et garde le contrat d'évolution, sa forme propre (`EVOLUTION.md`, sections 10.7 et 10.8) ; D14 ferme la boucle du deuxième couplage, par les campagnes de mesure de l'orchestrateur, dont un verdict sans effet observé fait une proposition que D5 suit ; D15 régule, au premier ordre comme D1 et D7, quel projet s'inscrit et où le binôme exporte : le dépôt de tickets d'une application, seul ; elles sont actives parce que leurs invariants ont leurs tests (règle 3).

## 7. Versions et points d'extension

L'observatoire suit le contrat de version de `EVOLUTION.md`. Le socle d'observation est inclus dans sa transmission, épinglé dans `manifest.json`, et référencé à sa version courante : une version du socle entraîne une version de l'observatoire, dont la vérification des enveloppes suit le socle.

- **E1** : systèmes qui exportent. En 1.15, le générateur de skills de ticket exporte dans `docs/c7e/observations.jsonl`, depuis sa version 1.8.0 les refus de la garde de ses arbres, leurs réponses et les étapes de leurs kits dev et démo compris, l'orchestrateur C7E (D12), ses registres et, depuis 3.10.0, ses campagnes de mesure closes, dans `docs/c7e/observations-orchestrateur-c7e.jsonl`, et le binôme Agent2Dev et Agent2Test, ses refus (D26), ses kits (D27), les révisions de ses constitutions (D28) et, pour Agent2Dev, ses décisions aux points de validation (D12), par l'outil d'export de l'observatoire (D7), dans `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`. Un autre système rejoindra la confrontation par son export, dans son journal, que l'observatoire ajoutera à sa liste.
- **E2** : pluralité des sujets. Depuis 1.5, une proposition ne se ratifie qu'avec l'avis consigné d'un examinateur indépendant, un observateur sur un autre modèle (D11) ; le développeur ratifie seul. Depuis 1.6, il en va de même dans les instances du binôme : un relâchement de sa constitution ne se publie qu'avec l'examen d'un observateur sur un autre modèle, consigné dans `constitution/examens/` de l'instance (Agent2Dev et Agent2Test, D28), et l'observatoire compte ces examens par avis (D12). Depuis 1.10, le contrat d'évolution lui-même ne se relâche qu'avec un tel examen, d'objet `evolution` (D13.INV-5). La ratification par au moins deux sujets humains distincts, référent, pair ou commanditaire, s'ajoutera à l'examen sans le remplacer, quand ces sujets prendront part à la gouvernance (`EVOLUTION.md`, section 10.7).
- **E3** : modèle de l'acceptable. Depuis 1.2, les refus, dérogations et faux refus du binôme se confrontent par règle, sous le modèle de l'acceptable (D8) ; depuis 1.3, ses kits, leurs applications, leurs échecs et leurs retours arrière, s'y comptent, selon le contrat des kits du socle de l'acceptable (D9). S'y ajoutent, depuis 1.8.1, les refus de la garde de l'orchestrateur, leurs réponses et son kit dev, et, depuis 1.9.0, ceux de la garde du générateur et ses kits dev et démo, chacun par une correspondance du socle d'observation, sections 6.4, 6.10 et 6.1 : l'acceptable est actif partout où le dépôt l'a posé ; une proposition sur les kits attendra des données réelles.
- **E4** : signaux du deuxième couplage. Depuis 1.4, deux signaux du catalogue d'`EVOLUTION.md`, section 10.6, les décisions d'Agent2Dev au point V2 et les délais de décision, sortent de leur instance et se comptent (D10). Depuis 1.8, la campagne de mesure de l'orchestrateur, avec un évaluateur indépendant, fait ses propositions « valeur », que le suivi lit dans la campagne suivante (D14, D5.INV-2). Depuis 1.13, chacun de ces deux signaux, au-delà de son seuil, sur vingt décisions d'une instance, fait une proposition « signal » à Agent2Dev (D10.INV-2), dont le suivi lit l'effet dans ses décisions (D5.INV-3). Un autre signal s'ajoutera par une correspondance du socle d'observation, quand sa spécification le journalisera, et ne proposera qu'avec un seuil ratifié.
- **E5** : révisions des formes propres dans les instances. Depuis 1.6, les révisions de la constitution du binôme, examens et publications, sortent de leur instance et se comptent (D12). La révision d'une autre forme propre d'une instance s'y ajoutera par une correspondance du socle d'observation, quand sa spécification la classera ; une proposition sur les révisions attendra des données réelles.

## 8. Règles globales

- **Proposer, jamais appliquer** : l'observatoire n'écrit dans le dépôt que des propositions ; il ne modifie aucune spécification ni aucun projet, n'écrit aucun examen, ne commite, ne pousse ni ne publie ; la pull request et sa ratification restent humaines (D4.INV-2), et un examen n'est qu'un avis (D11.INV-1).
- **Minimisation** : rien d'une instance n'entre dans le dépôt, sinon des valeurs minimisées : un système et ses versions, un motif, une profondeur, des nombres, des références tronquées (D4.INV-1). Le corps d'une proposition est rédigé par le développeur, qui n'y met aucune donnée d'une instance.
- **Local, au degré 2** : le magasin reste sur le poste, hors de tout arbre de travail (D1.INV-1). Le réseau se gradue, selon l'échelle ci-dessous ; changer de degré demande une version de l'observatoire, sur un plan ratifié, qui dit le degré nouveau et ses preuves.
- **Dépôt de tickets** : l'observatoire n'inscrit que le dépôt de tickets d'une application, que tient l'orchestrateur, et l'export du binôme n'écrit que dans lui, après la garde de l'orchestrateur ; un dépôt de l'application ne reçoit que le livrable de chaque ticket (D15).
- **Aucun niveau de plus** : l'observatoire ne lit que des enveloppes vérifiées (D1.INV-2) ; il ne lit ni le sel, ni le champ, ni le registre d'une instance. L'export du binôme (D7) agit à la source, à part, pour un système sans outil dans le dépôt : il lit les livrables qu'on lui désigne et le sel de l'instance, comme l'export d'un système, et ne touche pas au magasin.
- **Limites déclarées** : en 1.15, quatre systèmes exportent, le générateur, l'orchestrateur, Agent2Dev et Agent2Test (E1) ; leurs motifs ne se ressemblent pas, et ils ne se confrontent que par les invariants du dépôt que citent leurs écarts (D6), et par les règles de l'acceptable que citent les refus de chacun (D8) ; les enveloppes du registre des concepts, sans profondeur et qui visent l'instance, ne font ni retour ni récurrence : elles comptent dans l'état de l'écosystème. Le dépôt prouve l'export du binôme sur des livrables d'épreuve : le binôme réel les produira une fois construit. Seuls les faux refus récurrents et les verdicts de campagne sans effet observé font une proposition ; un refus seul ne fait que se compter, comme les kits, les signaux et les révisions, qui ne citent aucune règle ; un signal ne classe jamais des personnes, son sujet reste un rôle. L'effet d'une proposition sur une règle du noyau reste indécidable : le socle de l'acceptable n'exporte pas, et les enveloppes ne portent pas sa version. Un seul sujet ratifie, sur l'avis d'un examinateur indépendant dont le modèle se déclare sans se prouver, dans le dépôt comme dans les instances (E2) ; un relâchement examiné est une décision du développeur, que l'observatoire compte sans la juger. Avec une seule instance sur le poste, les retours, les invariants relevés par deux systèmes et les valeurs sans effet observé remontent, et les récurrences et les règles trop larges attendent une deuxième instance. Le dépôt prouve la boucle des campagnes sur des campagnes d'épreuve : de vraies campagnes se jouent sur le poste, et une proposition « valeur » part d'un seul jeu de tickets (D14). La gouvernance du dépôt ne se lit que dans son historique et son CHANGELOG : le délai d'une pull request part de son plus ancien commit, pas de son ouverture ; seules les fusions par merge commit se lisent ; les refus de la CI se lisent tels que l'export les dépose, une poussée forcée effaçant les commits qu'elle remplace, et sans export au commit lu ils se déclarent non mesurés ; les nombres d'une ligne « Instances lues » se citent, sans se prouver, le magasin restant sur le poste ; sur le poste, la lecture seule du relevé tient au code de son outil, que la recette contrôle, et non au jeton de `gh`, et une entrée déposée n'est plus relue, sauf relevé entier ; les comptes qu'un plan cite prouvent qu'ils se tirent de l'historique d'avant lui, pas que le développeur les a lus avant de décider, et ne se recalculent qu'avec l'historique entier ; une règle reformulée du contrat d'évolution compte comme un relâchement, même si elle renforce ; le bilan de la trajectoire ne cite que ce que le dépôt consigne : une décision ou un choix contre la recommandation que le CHANGELOG ne marque pas n'y entre pas, et ses cellules libres résument sans se vérifier (D13). Les trois couplages du troisième ordre sont fermés dans ces limites, le couplage 2 par les campagnes, ses signaux restant des comptes ; `EVOLUTION.md`, section 10.8, tient la viabilité de chacun, et du dépôt lui-même.

L'échelle de la règle « Local » ; le degré 2 est en vigueur depuis 1.12.0 (D13.INV-7) :

| Degré | Ce qui touche au réseau | Conditions |
|---|---|---|
| 0 | rien : le relevé de la forge se fait à la main, hors de tout outil | — |
| 1 | un seul outil, `releve-ci.mjs`, sur le poste ou dans la CI | lecture seule ; l'API REST de la forge seule, par `gh api`, sans champ, méthode ni corps ; ni le magasin, ni les projets ; il ne lance `observatoire.mjs` que pour `ci importer`, dans un processus à part ; ce qu'il relève n'entre dans les comptes que par l'export versionné |
| 2 | en plus, `depot --direct`, qui lance `releve-ci.mjs direct` dans un processus à part : pull requests ouvertes, leurs contrôles, fusionnées non relevées | ses chiffres, marqués « en direct », ne sont ni cités, ni versionnés, ni comptés ; `depot` n'ouvre pas le magasin |
| au-delà, exclu | des comptes lus en direct, sans export ; les forges ou les registres des projets clients | la reproductibilité des comptes cités (D13.INV-4) et la minimisation l'interdisent |

## 9. Critères de réussite

- **P1** : un journal altéré, réécrit, ou d'une version inconnue n'entre dans aucune confrontation ; le magasin ne fait que s'allonger.
- **P2** : un retour remonte dès une instance ; une récurrence demande deux instances distinctes.
- **P3** : l'état de l'écosystème dit, pour chaque instance, quels systèmes sont en retard sur leur version publiée.
- **P4** : une proposition ne porte aucune donnée d'une instance, et ne se répète pas.
- **P5** : l'effet d'une proposition ratifiée se mesure, ou se déclare indécidable.
- **P6** : un même invariant du dépôt, relevé par deux systèmes ou dans deux instances, remonte à la spécification qui le définit ; un même écart, constaté par un système et décidé dans le registre d'un autre, ne compte qu'une fois.
- **P7** : les refus du binôme sortent de leur instance minimisés, datés par leur rubrique, chaînés dans un journal par système ; une rubrique réécrite depuis son export arrête l'export.
- **P8** : une règle déclarée infondée par des faux refus dans deux instances remonte, trop large, à la spécification qui la définit ; un refus seul, ou des faux refus d'une seule instance, ne font que se compter.
- **P9** : les étapes des kits du binôme sortent de leur instance minimisées, une enveloppe par étape, reliées par l'ancre de leur kit ; l'observatoire les compte par système, environnement et instance, kits en attente et kits test non nettoyés compris, sans proposition.
- **P10** : les décisions d'Agent2Dev aux points de validation sortent de leur instance minimisées, chaque décision avec son délai, calculé à la source ; l'observatoire les compte par système et par point, en attente comprises, avec les délais médian et maximal ; un signal au-delà de son seuil propose.
- **P11** : une proposition ne se ratifie qu'avec l'avis consigné d'un examinateur indépendant, sur un autre modèle ; un avis défavorable n'empêche pas la ratification, qui lui répond ; un refus se décide seul.
- **P12** : les révisions de la constitution du binôme sortent de leur instance minimisées, une enveloppe par examen et par publication, reliées par l'ancre de la constitution, une seule fois quel que soit le nombre de livrables qui les portent ; l'observatoire les compte par système, par sens et par avis, avec les entrées relâchées et les instances, sans proposition.
- **P13** : la gouvernance du dépôt se compte à chaque appel, hors ligne, sans rien écrire : par pull request fusionnée, son délai, ses reprises, ses points hors plan ratifiés et le délai de sa consignation, avec médiane et maximum, et les consignations en attente ; un nombre que le CHANGELOG ne dit pas reste inconnu, et les refus de la CI, sans export au commit lu, se déclarent non mesurés.
- **P14** : une campagne de mesure close de l'orchestrateur se confronte, sortie de son instance d'un bloc ; un verdict non observé ou contraire remonte, dès une instance, en proposition « valeur » à l'orchestrateur, une par indicateur, qui, refusée, ne revient qu'avec une campagne nouvelle ; l'effet d'une ratifiée est le premier verdict décisif d'une campagne close sur une version qui la porte.
- **P15** : chaque plan de jalon cite les comptes du dépôt lus avant lui, que le vérificateur recalcule à l'identique de l'historique ; le contrat d'évolution ne change ses règles qu'avec une version nouvelle et son archive, un relâchement avec ses preuves, sa migration et son examen, une règle de sûreté jamais.
- **P16** : les refus de la CI se comptent dans un export versionné, que chaque consignation dépose d'un relevé de la forge, sans que l'observatoire se connecte au réseau ; la ligne que cite chaque plan les porte.
- **P17** : le relevé de la forge ne demande qu'une commande, à chaque consignation, et ne coûte que les pull requests nouvelles ; la CI confronte chaque entrée déposée à la forge ; le réseau ne touche qu'un outil, en lecture seule, au degré que la règle « Local » nomme.
- **P18** : un signal du binôme au-delà de son seuil remonte au dépôt en proposition, à Agent2Dev, avec la clause qu'il observe ; ratifiée, son effet se lit dans les décisions d'Agent2Dev des versions qui la portent.
- **P19** : une instance réelle se met en service sans surprise, essayée avant d'être inscrite ; ce que le poste en lit remonte au dépôt en une ligne minimisée, citée, dont la forme se vérifie, sans rien de brut.
- **P20** : le bilan du passage au troisième ordre ne cite que ce que le dépôt consigne, vérifié au commit où il se fige : ses comptes, ses couplages, les fusions de ses jalons et leurs points hors plan, ses décisions de trajectoire et ses choix contre la recommandation ; rien d'un journal tenu hors du dépôt.
- **P21** : un projet ne s'inscrit, et le binôme n'y exporte, que s'il est le dépôt de tickets conforme d'une application ; ailleurs, rien n'est écrit, ni journal, ni sel, ni magasin.
- **P22** : le débit de la ratification se règle : une pull request de jalon déclare ses points hors plan, que sa consignation ratifie au même nombre, et porte au plus dix points hors plan et deux mille lignes relisibles, ou un plan révisé avant la fusion ; la CI le contrôle avant la fusion, et les comptes nomment celles qui dépassent.
- **P23** : une version qui ne fait que suivre ses références se dit et se prouve : son journal la dit correctif de références, sa pull request la nomme, et la CI certifie qu'elle ne change que des versions déclarées et des empreintes ; les comptes comptent ces correctifs.

## 10. Invariants

**D1 : inscription et relevé**

- **D1.INV-1** : le magasin de l'observatoire est dans le répertoire Git commun du clone d'Agent2Prompt, `<git-common-dir>/agent2prompt/observatoire/`, partagé par ses worktrees et hors de tout arbre de travail : il n'est jamais versionné, publié ni exporté, et ne garde que les chemins des projets inscrits et les miroirs de leurs journaux.
- **D1.INV-2** : un journal ne se relève que vérifié selon le socle épinglé, schéma, chaîne et tête ; un journal altéré, ou réécrit depuis le dernier relevé, est refusé et son miroir reste tel quel ; un miroir ne fait que s'allonger, et un magasin altéré arrête tout relevé.
- **D1.INV-3** : une enveloppe d'un système ou d'une version que le dépôt ne publie pas est écartée de toute confrontation, et signalée.
- **D1.INV-4** : `inscrire --essai` fait les contrôles de l'inscription et dit ce que l'observatoire lirait du projet : chaque journal présent, ses enveloppes et les systèmes qui y exportent, avec leur dernière version, et si l'instance est déjà inscrite ; il n'inscrit rien, n'écrit rien, pas même le magasin, et refuse ce que refuserait l'inscription.

**D2 : confrontation entre instances**

- **D2.INV-1** : une récurrence est un même motif, à la même profondeur, pour un même système, dans au moins deux instances distinctes, comptées par leur empreinte et non par leurs projets ; un motif générique, un verdict neutre ou une décision n'en font pas.
- **D2.INV-2** : un retour est une proposition d'une instance qui vise une spécification et qu'une décision humaine de cette instance a retenue ; il remonte dès une instance ; une proposition refusée, ou qui ne vise que l'instance, ne remonte pas.

**D3 : état de l'écosystème**

- **D3.INV-1** : pour chaque instance, chaque système qui exporte est comparé à la version que le dépôt publie : à jour, en retard, ou inconnue.
- **D3.INV-2** : `etat --ligne` résume le magasin du poste en une ligne, « - Instances lues (magasin du poste, le AAAA-MM-JJ) : … » : instances et enveloppes, celles qu'il écarte, les instances de chaque système que le dépôt connaît, par ordre alphabétique, les candidats par sorte, retour, récurrence, invariant, règle trop large, valeur et signal, et les propositions du dépôt par statut ; des nombres et des noms de spécification seulement, ni empreinte d'instance, ni date d'enveloppe, ni chemin. Le développeur la cite au CHANGELOG ; le vérificateur du dépôt contrôle que chaque ligne citée a la forme que la commande écrit, ses systèmes des spécifications du dépôt, chacun dans au plus autant d'instances que la ligne en compte, et n'en recalcule pas les nombres.

**D4 : propositions au dépôt**

- **D4.INV-1** : une proposition suit le format `observatoire.proposition/1` : son en-tête ne porte que des valeurs minimisées, système, versions, sorte, motif, profondeur, nombres d'instances et d'enveloppes, références tronquées et statut, et, pour une proposition par invariant ou par faux refus, l'invariant du dépôt et les systèmes qui l'ont relevé ; ses sortes : retour, récurrence, invariant, faux refus, valeur et, depuis 1.13.0, signal ; aucun texte, chemin, clé ni nom d'une instance n'entre dans le dépôt.
- **D4.INV-2** : l'observatoire n'écrit dans le dépôt que des propositions, dans `observatoire/propositions/`, ne modifie ni une spécification ni un projet, ne commite ni ne publie : la pull request et sa ratification restent humaines ; une proposition ouverte ou ratifiée ne se répète pas, et une proposition refusée ne revient qu'avec une instance nouvelle, une proposition « valeur », qu'avec une campagne nouvelle (D14.INV-1).

**D5 : suivi des propositions ratifiées**

- **D5.INV-1** : l'effet d'une proposition ratifiée se mesure par la part de son motif dans les enveloppes du système, avant et après la version qui la porte ; il ne se déclare, observé ou non observé, qu'avec au moins vingt enveloppes de part et d'autre, sinon il est indécidable.
- **D5.INV-2** : l'effet d'une proposition « valeur » ratifiée en version V est le premier verdict décisif, au moins dix paires évaluées, de son indicateur, d'une campagne close sur une version de la méthode égale ou postérieure à V, dans l'ordre des dates des verdicts, puis des instances : observé s'il l'est, non observé s'il est non observé ou contraire ; tant qu'aucun verdict ne l'est, l'effet est indécidable.
- **D5.INV-3** : l'effet d'une proposition « signal » ratifiée en version V d'Agent2Dev est son signal recalculé sur les décisions d'Agent2Dev de toutes les instances, prises aux versions antérieures à V, puis à V et après : observé s'il repasse sous son seuil après V, non observé s'il l'atteint encore ; il ne se déclare qu'avec au moins vingt décisions que le signal retient de part et d'autre, sinon il est indécidable.

**D6 : confrontation entre systèmes**

- **D6.INV-1** : un même invariant du dépôt, cité par des écarts ou des dérogations, fait un candidat quand ses écarts distincts sont au moins deux et viennent de deux instances ou de deux systèmes ; un écart se désigne par son instance et son ticket, et les enveloppes d'un même écart, celle du système qui le constate et celle du registre où il est décidé, ne comptent qu'une fois ; un invariant que le dépôt ne définit pas ne fait pas de candidat ; une réponse à un refus, qui vise l'enveloppe de son refus, n'est pas un écart : elle relève de D8.
- **D6.INV-2** : un candidat par invariant se propose à la spécification qui définit l'invariant, à sa version courante, avec les systèmes qui l'ont relevé ; ses références désignent chaque enveloppe par son instance tronquée, son système et son numéro, puisque chaque système tient son journal.

**D7 : export du binôme**

- **D7.INV-1** : l'export du binôme traduit la rubrique `acceptable` d'un livrable d'Agent2Dev ou d'un journal de tests d'Agent2Test selon la correspondance du socle d'observation, section 6.5, sa rubrique `kits` selon la section 6.6, pour Agent2Dev, sa rubrique `points` selon la section 6.7, et sa rubrique `revisions` selon la section 6.8 : une enveloppe par refus, par réponse, par étape d'un kit, un échec en une seule, par présentation d'un point et par décision, avec son délai calculé à la source, et par examen et par publication d'une constitution, datée par la rubrique, au nom et à la version du système qui a produit l'enregistrement ; il ne modifie aucun fichier désigné, et la même rubrique, sous le même sel, donne les mêmes enveloppes, octet pour octet, quel que soit l'ordre des fichiers.
- **D7.INV-2** : l'export écrit dans le projet, le dépôt de tickets de l'application depuis 1.16.0 (D15), un journal par système, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, en ajout seul, chaîné, avec sa tête, sous le sel de l'instance, qu'il lit dans le répertoire Git commun du projet, ou tire s'il n'y existe aucun journal d'enveloppes ; un enregistrement déjà exporté ne l'est pas deux fois, ni une révision du grand livre que portent plusieurs sources ; une réponse venue après son refus le vise, la validation d'un kit, l'enveloppe de sa remise, et une décision, l'enveloppe de la présentation de son point ; un journal altéré, une source illisible, une rubrique qui change ou retire un enregistrement exporté, deux sources qui disent autrement une même révision, un relâchement sans l'examen de la même constitution juste avant lui, un sel absent alors qu'un journal existe, ou étranger à l'un d'eux, ou une enveloppe mal formée arrêtent l'export, sans rien écrire.
- **D7.INV-3** : aucune enveloppe de l'export ne porte l'objet refusé, le motif d'une réponse, le commentaire d'un échec ou d'une décision, son canal ni le nom d'une personne : la règle sort préfixée par la spécification qui la définit, le rôle qui répond ou déclare par son nom dans le socle, la demande, la campagne, l'empreinte du patch d'un kit et celle d'une constitution par leur empreinte salée, la version d'une constitution jamais ; l'export n'écrit rien dans le magasin de l'observatoire, et le sel ne s'affiche ni ne sort.

**D8 : confrontation de l'acceptable**

- **D8.INV-1** : les refus se confrontent par règle : pour chaque invariant qu'un refus cite, l'observatoire rend le nombre de refus, de dérogations et de faux refus, les systèmes qui les ont produits et le nombre d'instances où ils ont paru, une réponse comptant sous la règle du refus qu'elle vise, dans le journal de son système ; un refus, une dérogation ou un faux refus ne fait ni retour, ni récurrence, ni candidat par invariant.
- **D8.INV-2** : une règle que le dépôt définit, déclarée infondée par des faux refus dans au moins deux instances distinctes, fait un candidat « règle trop large », de sorte `faux-refus`, proposé à la spécification qui la définit, à sa version courante, avec les systèmes qui ont relevé ces faux refus ; un refus sans faux refus, des faux refus d'une seule instance, ou une règle que le dépôt ne définit pas n'en font pas.

**D9 : confrontation des kits**

- **D9.INV-1** : les kits se comptent par système et par environnement, leurs étapes se reconnaissant à l'ancre de leur kit : remis, validés, appliqués, en échec, défaits, validés en attente d'application, kits test et démo appliqués sans nettoyage déclaré, et le nombre d'instances où ils ont paru, un échec comprenant son retour arrière ; une enveloppe de kit ne fait ni retour, ni récurrence, ni candidat par invariant ou par faux refus, et la confrontation des kits ne propose rien.

**D10 : confrontation des signaux**

- **D10.INV-1** : les décisions aux points de validation se comptent par système et par point, une décision se reconnaissant à la présentation qu'elle vise, dans le journal de son système : présentations, décisions retenues, amendées et refusées, présentations en attente, délais médian et maximal, lus dans la mesure de chaque décision, et le nombre d'instances ; une enveloppe de point ne fait ni retour, ni récurrence, ni candidat, et ne classe aucune personne.
- **D10.INV-2** : un signal du binôme propose au-delà de son seuil : dans une instance, au moins vingt décisions d'Agent2Dev qu'il retient, et son seuil atteint, la moitié au moins des décisions du point V2 amendées ou refusées, ou un délai médian d'au moins 24 heures sur les décisions qui en portent un, font un candidat de la sorte `signal`, motif `signal-point-v2` ou `signal-delai-decision`, proposé à `agent2dev`, dès une instance, sans profondeur ni invariant ; ses références sont ces décisions, ses versions celles d'Agent2Dev qui les ont prises, et son corps nomme la clause du catalogue que le signal observe et les mesures de chaque instance. Refusé, il ne revient qu'avec une instance nouvelle, absente de ses références. Un signal ne classe jamais des personnes.

**D11 : examen indépendant**

- **D11.INV-1** : une proposition ne se ratifie qu'avec son examen, du même nom dans `observatoire/examens/`, qui la vise ; une version qui relâche une forme propre du dépôt cite à son journal l'examen de la spécification à cette version, ou, pour le contrat d'évolution, celui de sa version, `evolution-<version>.md` (`EVOLUTION.md`, section 10.7) ; un avis ne décide jamais, et une ratification contre un avis défavorable lui répond ; un refus n'en demande pas. Contrôle : commande `verifier` de l'outil et vérificateur du dépôt, sur des propositions ratifiées avec et sans examen, et des constitutions d'exemple relâchées.
- **D11.INV-2** : un examen suit le format fermé `observatoire.examen/1` : rien que des valeurs minimisées, l'objet, pour une spécification son nom et sa version, pour une constitution, dans son instance, son système et sa version, pour le contrat d'évolution sa seule version, l'examinateur, un rôle, son modèle déclaré et son avis dans la liste ; son corps, sous `## Avis`, les points de l'examinateur, sans donnée d'une instance ; l'examen d'une constitution vit dans son instance, sous le nom de sa version, jamais dans le dépôt ; l'observatoire n'en écrit aucun. Contrôle : examens altérés, refusés.

**D12 : confrontation des révisions**

- **D12.INV-1** : les révisions des constitutions se comptent par système : publications, par sens, première, neutre, renforcement, relâchement, entrées relâchées, lues dans la mesure de chaque publication, examens, par avis, favorable, réservé, défavorable, et le nombre d'instances ; une enveloppe de révision ne fait ni retour, ni récurrence, ni candidat, et la confrontation des révisions ne propose rien.

**D13 : le dépôt observé**

- **D13.INV-1** : le dépôt s'observe hors ligne, sans jeton : la commande `depot` ne lit que l'historique Git de la branche courante du clone, en premier parent, son `CHANGELOG.md` et, s'il existe, l'export des contrôles de la CI, `observatoire/ci/controles.json` (D13.INV-6) ; elle n'écrit rien, ni journal, ni enveloppe, ni proposition, ne touche pas au magasin, et ses comptes se recalculent à chaque appel.
- **D13.INV-2** : seule une fusion par merge commit, de sujet « Merge pull request #N from … », est une pull request ; son délai court de la date du plus ancien de ses commits à celle de sa fusion, et ses reprises sont ses commits au-delà du premier ; une pull request de branche `docs/ratification-<n>` est la consignation de la n° n, qui compte pour elle et jamais comme une de plus, et son délai court de la fusion de la n° n à la sienne ; une pull request fusionnée après la dernière consignée, sans consignation, est en attente.
- **D13.INV-3** : un compte ne se devine pas : les points hors plan d'une pull request se lisent dans sa ligne « Décisions ratifiées » du CHANGELOG, la plus récente, quand elle dit leur nombre, sinon ils restent inconnus, hors des comptes ; les refus de la CI, que l'historique ne garde pas, se lisent dans l'export au commit lu, et sans lui se déclarent non mesurés ; le dépôt observé ne fait aucun candidat.
- **D13.INV-4** : chaque plan de jalon ratifié cite les comptes du dépôt lus avant lui : la section du CHANGELOG qui consigne sa ratification, « Décisions ratifiées avant la rédaction (plan du jalon … », porte une ligne, une seule, « Comptes lus avant le plan (commit `<commit>`) : … », celle qu'écrit `depot --jusqua <commit> --ligne` ; le commit est un ancêtre de celui qui écrit la ligne, ou de la branche courante tant qu'elle n'est pas commitée, et les comptes se recalculent à l'identique de l'historique et du CHANGELOG de ce commit ; l'obligation part du premier plan qui cite les siens, sans effet rétroactif, et une ligne sans plan est refusée ; sans historique Git, rien ne se recalcule, et un clone superficiel est refusé. Contrôle : vérificateur du dépôt, sur des historiques d'épreuve, des comptes altérés, un commit étranger, un plan sans ses comptes.
- **D13.INV-5** : le contrat d'évolution, `EVOLUTION.md`, est une forme propre du dépôt : sa version est dans son titre ; ses règles, `EVn`, marquées en tête de leur ligne, de sûreté pour certaines, l'entrée de sa version au journal du contrat les compte et les empreinte, de sorte qu'une règle ne change qu'avec une version nouvelle ; l'archive de chaque version précédente, `archives/EVOLUTION-vX.Y.Z.md`, reste telle quelle ; contre la dernière, une règle ajoutée, ou qui devient de sûreté, renforce le contrat, une règle retirée ou reformulée le relâche, et l'entrée cite alors ses preuves et son examen, `observatoire/examens/evolution-<version>.md`, d'objet `evolution`, auquel elle répond s'il est défavorable ; tout changement de règle dit sa migration ; une règle de sûreté ne se retire ni ne se reformule, et un numéro ne se reprend pas. Contrôle : vérificateur du dépôt, sur des contrats d'épreuve renforcés, relâchés avec et sans examen, une règle de sûreté affaiblie, un numéro repris.
- **D13.INV-6** : les refus de la CI se lisent dans l'export versionné `observatoire/ci/controles.json`, au format fermé `observatoire.ci/1`, que `ci importer` traduit, hors ligne, d'un relevé de l'API REST de la forge fait hors de l'outil : par pull request fusionnée, sa branche et son commit de fusion ; pour chacun de ses commits, le nombre de ses contrôles conclus et le nom de ceux qui le refusent, `failure`, `startup_failure` ou `timed_out` ; un relevé incomplet, un contrôle en cours ou deux dépôts sont refusés. Un commit est refusé si un contrôle le refuse ; un commit sans contrôle n'est ni refusé ni accepté ; une fusion malgré un refus est celle dont le dernier commit est refusé. `depot` compte, sur les pull requests que l'historique lu a fusionnées et que l'export couvre, les commits contrôlés, refusés et sans contrôle, les pull requests refusées, les fusions malgré un refus, celles que l'export ne couvre pas encore et les contrôles qui refusent ; la ligne que cite un plan porte ces refus quand l'export existe au commit lu, et ne change pas sinon. L'export couvre toute pull request dont le CHANGELOG consigne les décisions et, avec l'historique Git, chaque pull request fusionnée avant le commit qui l'écrit ; chaque commit de fusion qu'il cite est dans l'historique, chaque commit dans sa pull request quand elle est fusionnée par un merge commit (`EVOLUTION.md`, EV36). Contrôle : vérificateur du dépôt, sur des relevés et des exports d'épreuve, un relevé incomplet, une pull request consignée absente, un commit étranger.
- **D13.INV-7** : le relevé de la forge s'outille, au degré 2 de la règle « Local » (section 8) : `releve-ci.mjs`, le seul outil de l'observatoire qui se connecte au réseau, n'appelle que l'API REST de la forge, par `gh api`, une adresse relative au dépôt, sans champ, méthode ni corps, et ne garde de chaque réponse que les champs que l'import lit ; il n'ouvre ni le magasin, ni les projets, et ne lance `observatoire.mjs` que pour `ci importer`, dans un processus à part. `relever` ne relève que les pull requests fusionnées que l'export ne couvre pas, que `ci importer --ajout` y ajoute sans toucher aux autres, refusant un autre dépôt ou une pull request déjà présente, et `--complet` refait l'export entier, le même à l'octet près ; `verifier --base <révision>` refait le relevé des pull requests que l'export ajoute ou change depuis cette révision, et nomme chaque écart à la forge ; `direct` rend l'état présent de la forge, pull requests ouvertes, leurs contrôles en cours et leurs refus, fusionnées que l'export ne couvre pas, sans rien écrire, et `depot --direct` le montre, marqué « en direct », jamais avec `--ligne` ni `--jusqua`. Contrôle : recette de l'outil sur une forge d'épreuve, sans connexion ; recette de spécification, qui n'ouvre le réseau qu'à cet outil.
- **D13.INV-8** : le bilan du passage au troisième ordre, `docs/troisieme-ordre/bilan.md`, se fige à un commit qu'il nomme en tête, « > Bilan figé le AAAA-MM-JJ, au commit `<commit>` », un ancêtre du commit qui écrit cette ligne, ou de la branche courante tant qu'elle n'est pas commitée, et daté au plus tôt du jour de ce commit ; ce qu'il cite du dépôt se recalcule à ce commit : ses comptes, une ligne, une seule, « - Comptes du dépôt (commit `<commit>`) : … », celle qu'écrit `depot --jusqua <commit> --ligne` ; ses couplages, les lignes du tableau de la section 10.8 d'`EVOLUTION.md` à ce commit, dans l'ordre, chacune avec les mêmes preuves, le même statut et le même manque ; ses jalons, chacun avec sa pull request et son commit de fusion, sa consignation, de branche `docs/ratification-<n>`, et le sien, dans l'historique de ce commit en premier parent, dans l'ordre de leur fusion, et les points hors plan que le CHANGELOG de ce commit dit ratifiés, « — » s'il ne dit pas leur nombre ; ses décisions de trajectoire, chacune `Rn` et le lieu qui la consigne, la ligne des décisions ratifiées d'un plan, « plan du jalon X », ou d'une pull request, « pull request n° N », au CHANGELOG de ce commit, qui la marque, et toutes celles que ces lignes marquent ; ses choix contre la recommandation, chacun une décision qu'une ligne de plan marque « contre la recommandation », et tous ceux-là. Figé, il ne suit pas le dépôt : rien de ce qui vient après son commit ne le change, et un bilan nouveau se fige à un commit plus récent. Sans bilan, rien n'est exigé ; sans historique Git, sa forme seule se vérifie ; un clone superficiel est refusé. Contrôle : vérificateur du dépôt, sur des historiques d'épreuve, des comptes, des couplages, des fusions, un ordre, des points hors plan, des décisions et des choix altérés, un commit étranger.
- **D13.INV-9** : le débit des jalons se règle (`EVOLUTION.md`, EV37) : une pull request de jalon, celle dont les lignes ajoutées au CHANGELOG portent un plan ratifié, « Décisions ratifiées avant la rédaction (plan du jalon … », déclare dans sa section ses points hors plan, une ligne « Points hors plan : N », en lettres ou en chiffres, et sa consignation, dès qu'elle existe, en ratifie le même nombre, qu'elle dit ; elle porte au plus dix points hors plan et deux mille lignes relisibles, les lignes ajoutées et retirées de son diff, du point où elle quitte sa base à sa tête, hors des fichiers dont un chemin passe par `transmissions/` ou `archives/`, de `glossaire.md`, de l'export de la CI et des fichiers binaires ; au-delà, sa section porte un plan révisé, « Plan révisé avant la fusion : … ». `controlerPullRequest` le vérifie contre la base que la CI de la pull request donne au vérificateur, `tools/verifier.mjs --base`, sans quoi rien n'est contrôlé, et `controlerPlafonds` la concordance des consignations ; une pull request sans plan dans ses lignes n'a pas de plafond. Dès qu'une section déclare ses points hors plan, les comptes nomment les pull requests de jalon déclarées et consignées au-delà du plafond, par leurs points ratifiés ou les lignes relisibles de leur fusion, plan révisé ou non, et la ligne qu'un plan cite y gagne un segment ; sinon rien ne change. Contrôle : recette, sur des historiques d'épreuve, des pull requests au-delà par leurs points ou par leurs lignes, avec et sans plan révisé, sans déclaration, sans plan, sur une base qui avance ; des consignations qui ne concordent pas.
- **D13.INV-10** : les correctifs de références se disent, se certifient et se comptent (`EVOLUTION.md`, EV38) : une version qui ne fait que suivre ce qu'elle cite, ses références et les fichiers partagés qu'elle épingle, commence son entrée de journal par « correctif de références », et la section du CHANGELOG de sa pull request la nomme, une ligne « Cascade : skill X.Y.Z, … ». `certifierCascades`, que `tools/verifier.mjs --base` appelle dans la CI de la pull request, la certifie contre sa base : hors de l'archive de sa version précédente, de son entrée de journal et de la version précédente que son manifeste ajoute, chaque fichier de sa spécification garde ses lignes, qui ne changent que par sa version, par celles qu'elle monte, de ses références et de ses fichiers partagés, et par des empreintes sha256 ; quand son journal vit à part, son point d'entrée, qui n'en garde que l'entrée de sa version, perd celle de la précédente, et passer son journal à part n'est jamais un correctif de références ; une version certifiée se dit correctif de références, une version qui s'en dit l'est, et les lignes « Cascade » de la pull request les nomment toutes, et elles seules. `controlerCascades` vérifie que chaque version nommée au CHANGELOG a son entrée de journal ainsi marquée, dans le fichier que déclare son manifeste, `journal`, ou dans son point d'entrée. Dès qu'une section en nomme, la ligne qu'un plan cite compte les correctifs de références nommés ; sinon rien ne change. Contrôle : recette, sur des dépôts d'épreuve, d'un correctif certifié, d'un correctif qui change sa prose ou une version qu'il ne monte pas, d'une version non marquée ou non nommée, d'une ligne qui nomme ce que la pull request ne publie pas, du compte, d'un correctif dont le journal vit à part et d'un journal passé à part par un correctif.

**D14 : confrontation des campagnes**

- **D14.INV-1** : une campagne se confronte par les enveloppes de l'orchestrateur ancrées à elle : la version de la méthode évaluée, les tickets évalués, le verdict et les paires évaluées de chaque indicateur ; un verdict non observé ou contraire fait un candidat « valeur », un par indicateur, à l'orchestrateur, dès une instance, sans profondeur ni invariant, et un verdict observé ou indécidable n'en fait pas ; une proposition « valeur » refusée ne revient qu'avec une campagne nouvelle, absente de ses références.


**D15 : dépôt de tickets**

- **D15.INV-1** : l'export du binôme vérifie d'abord le projet par la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs`, et, hors d'un dépôt de tickets conforme, hors de Git, avec un dépôt distant, sans `docs/c7e/depots.json`, ou avec un dépôt de l'application qui suit ou porte un fichier des systèmes, s'arrête sans rien écrire, ni journal ni sel ; un dépôt de l'application ne reçoit rien de l'export.
- **D15.INV-2** : l'observatoire n'inscrit que le dépôt de tickets conforme d'une application : `inscrire` et son essai refusent tout autre projet, un dépôt de l'application même porteur des journaux d'une installation antérieure, sans rien écrire, pas même le magasin.
## 11. Journal de révision

Le journal entier, une entrée par version, de la plus ancienne à la plus récente, est dans `JOURNAL.md`, transmis avec le skill et lu sur demande : ce point d'entrée n'en garde que l'entrée de sa version, à l'identique (`EVOLUTION.md`, section 7).

**1.18.1** (2026-12-14) : correctif, jalon L2, le contexte à l'activation (`EVOLUTION.md` 1.4.0, EV39), P4 de l'analyse du dépôt du 12 décembre 2026. Le journal de révision passe dans `JOURNAL.md`, transmis avec le skill et lu sur demande : le point d'entrée n'en garde que l'entrée de sa version, et son activation perd environ 20 600 caractères, le quart de son corps activé. D13.INV-10 lit le journal là où il vit : `controlerCascades` cherche l'entrée d'une version nommée au CHANGELOG dans le fichier que déclare son manifeste, `journal`, ou dans son point d'entrée ; `certifierCascades` certifie un correctif de références dont le point d'entrée ne garde que l'entrée de sa version, celle de la précédente s'en retirant, et passer son journal à part n'est jamais un correctif de références. Aucune dimension ni aucun invariant ajouté ; un test de plus dans sa recette. Décisions ratifiées avant la rédaction : plan du jalon L2, l'option 1 du comparatif de P4 pour chaque skill, à sa prochaine version. Archive : `archives/SKILL-v1.18.0.md`.
<<<FIN SKILL.md>>>

<<<FICHIER JOURNAL.md>>>
# Journal de révision de l'observatoire

Une entrée par version, de la plus ancienne à la plus récente. Le point d'entrée, `SKILL.md`, garde celle de sa version, à l'identique ; les versions précédentes du skill restent au dépôt, archivées, chacune avec sa transmission.

**1.0.0** (2026-11-24) : création, jalon J2 du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). Dimensions D1 à D5, actives ; D2 à D5 forment la première boucle OC3 du dépôt, entre systèmes. Outil `observatoire.mjs` ; magasin local dans le répertoire Git commun du clone ; propositions dans `observatoire/propositions/`, au format `observatoire.proposition/1`. Socle `socle-observation` 1.1.0 inclus et référencé. Décisions ratifiées avant la rédaction (plan du jalon J2) : spécification `observatoire`, transmissible et outillée (O1) ; magasin dans le répertoire Git commun du clone (O2) ; retours dès une instance et récurrences dans au moins deux (O3) ; propositions versionnées, leur statut inscrit par la pull request de ratification (O4).

**1.1.0** (2026-11-24) : dimension D6 active, la confrontation entre systèmes, jalon J1c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10). L'observatoire relève aussi le journal de l'orchestrateur C7E, `docs/c7e/observations-orchestrateur-c7e.jsonl`, que l'export de sa version 3.7.0 écrit sous le sel de l'instance (E1), et reconnaît en clair les identifiants de concepts `C_<DOMAINE>_<NNN>`. Une sorte de candidat de plus, l'invariant : un même invariant du dépôt, relevé par des écarts distincts de deux systèmes ou de deux instances, proposé à la spécification qui le définit ; le même écart, constaté par le générateur et décidé au registre des écarts de l'orchestrateur, ne compte qu'une fois. Module `systemes` ; invariants D6.INV-1 et D6.INV-2 ; D4.INV-1 étendu à l'en-tête d'une proposition par invariant, qui porte l'invariant et les systèmes, identifiants du dépôt, sans rien relâcher de la minimisation ; références qui nomment le système de chaque enveloppe ; effet d'une proposition par invariant mesuré sur les écarts qui le citent, dans les enveloppes de la spécification qui le définit. Onze invariants. Décision ratifiée avant la rédaction : confrontation par invariant (C4, plan du jalon J1c). Archive : `archives/SKILL-v1.0.0.md`.

**1.2.0** (2026-11-25) : dimensions D7 et D8 actives, jalon J3c du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : l'export des refus du binôme et la confrontation de l'acceptable ferment, dans leurs limites déclarées, la boucle du troisième couplage, avec les valeurs. Outil `export-binome.mjs`, module `export-binome` (D7) : la rubrique `acceptable` d'un livrable d'Agent2Dev ou d'un journal de tests d'Agent2Test, traduite selon la correspondance du socle d'observation 1.2.0, section 6.5, dans un journal par système du projet de l'application, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, sous le sel de l'instance ; l'outil agit à la source, à part du magasin. Module `acceptable` (D8) : refus, dérogations et faux refus comptés par règle, par système et par instance ; une sorte de candidat de plus, `faux-refus`, une règle déclarée infondée par des faux refus dans au moins deux instances, proposée trop large à la spécification qui la définit, le socle de l'acceptable pour une règle `SA`. Le préfixe `SA` est reconnu dans le champ `invariant`, et le sujet `testeur`. D4.INV-1 étendu à l'en-tête d'une proposition par faux refus, sans rien relâcher de la minimisation ; D6.INV-1 précisé : une réponse à un refus n'est pas un écart. Défaut corrigé : une décision visait, par son numéro, une enveloppe de n'importe quel journal de son instance ; elle vise désormais celle du journal de son système, où les numéros recommencent à 1. Seize invariants. Socle `socle-observation` 1.2.0 inclus et référencé. Décisions ratifiées avant la rédaction : plan du jalon J3c, X1 à X3 et X5. Archive : `archives/SKILL-v1.1.0.md`.

**1.3.0** (2026-11-25) : dimension D9 active, jalon J3e du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), l'export des kits. D7 étendue : `export-binome.mjs` traduit aussi la rubrique `kits` d'un livrable d'Agent2Dev ou d'un journal de tests d'Agent2Test, selon la correspondance du socle d'observation 1.3.0, section 6.6 : la remise, la validation, qui vise la remise, l'application ou son échec, en une seule enveloppe, et le retour arrière d'un kit, reliés par l'ancre de nature `kit`, dans les mêmes journaux, sous le même sel, tout ou rien comme avant ; une étape exportée ne change plus, une étape nouvelle s'ajoute. Module `kits` (D9) : les kits comptés par système et par environnement, remis, validés, appliqués, en échec, défaits, en attente d'application, kits test sans nettoyage déclaré, avec leurs instances ; des comptes seulement, sans candidat. D7.INV-1 à D7.INV-3 étendus aux kits, sans rien relâcher de la minimisation ; dix-sept invariants. La nature d'ancre `kit` est reconnue. Socle `socle-observation` 1.3.0 inclus et référencé. Décisions ratifiées avant la rédaction : plan du jalon J3e, Y1 à Y3. Archive : `archives/SKILL-v1.2.0.md`.

**1.4.0** (2026-11-25) : dimension D10 active, jalon J4 réduit du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10) : le deuxième couplage, entre description et pratique, s'ouvre. D7 étendue : `export-binome.mjs` traduit aussi la rubrique `points` d'un livrable d'Agent2Dev, selon la correspondance du socle d'observation 1.4.0, section 6.7 : chaque présentation d'un point de validation, et sa décision, qui la vise avec la valeur `retenue`, `amendee` ou `refusee` et porte, dans le champ `mesure`, le délai de décision en secondes, calculé à la source sur les dates de la rubrique ; la date d'une enveloppe peut être avancée, son délai jamais. Module `signaux` (D10) : décisions comptées par système et par point, retenues, amendées, refusées, présentations en attente, délais médian et maximal, avec leurs instances ; des comptes seulement, sans candidat ; un signal ne classe jamais des personnes. Ces deux signaux observent les clauses de second ordre d'agent-tdd-jira et d'agents-paralleles-gitlab, au catalogue d'`EVOLUTION.md`, section 10.6. Le champ `mesure` est reconnu, au schéma fermé ; point d'extension E4, les signaux du deuxième couplage ; D7.INV-1 à D7.INV-3 étendus aux points ; dix-huit invariants. Socle `socle-observation` 1.4.0 inclus et référencé. Décisions ratifiées avant la rédaction : plan du jalon J4 réduit, Z1 à Z5. Archive : `archives/SKILL-v1.3.0.md`.

**1.5.0** (2026-11-26) : dimension D11 active, l'examen indépendant, jalon J5a du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10), la révision des formes propres. Le développeur ratifie seul ; entre la proposition et sa ratification, un observateur sur un autre modèle que celui qui l'a préparée donne son avis, `favorable`, `reserve` ou `defavorable`, dans `observatoire/examens/`, au format fermé `observatoire.examen/1`, sous le nom de la proposition ; l'examen d'une version qui relâche une forme propre du dépôt s'appelle `<spécification>-<version>.md` et se cite au journal de cette version. Module `examens` ; `observatoire.mjs verifier` contrôle les examens, et qu'une proposition ratifiée a le sien, qui lui répond s'il est défavorable ; le vérificateur du dépôt fait de même, et compare les formes propres à leur version précédente. Le format des propositions ne change pas ; l'observatoire n'écrit aucun examen. D4 étendue : une ratification exige l'examen, un refus non ; E2 récrit, la pluralité des sujets humains restant une limite déclarée ; critère P11 ; vingt invariants. Décisions ratifiées avant la rédaction : plan du jalon J5, W1 à W4, la pluralité d'une révision devenue un examen indépendant. Archive : `archives/SKILL-v1.4.0.md`.

**1.6.0** (2026-11-26) : dimension D12 active, la confrontation des révisions, jalon J5b du passage du dépôt au troisième ordre (`EVOLUTION.md`, section 10.7), la révision dans l'instance. La constitution d'Agent2Dev et d'Agent2Test ne se publie plus sans être classée, et un relâchement n'y passe qu'avec l'examen d'un observateur sur un autre modèle et ses preuves (D28) ; examens et publications, entrées du grand livre, sortent par la rubrique `revisions` des livrables et des journaux de tests. L'export du binôme la traduit selon le socle d'observation 1.5.0, section 6.8 : l'examen, une observation de l'observateur extérieur, `observateur-externe`, de nature son avis ; la publication, une observation du référent, de nature son sens, avec ses relâchements comptés dans sa mesure ; motif `revision-constitution`, ancre la constitution, par l'empreinte salée de son empreinte ; une révision que portent plusieurs sources ne s'exporte qu'une fois, sous la référence salée du grand livre, et deux sources qui la disent autrement, comme un relâchement sans son examen, arrêtent l'export ; la clé `grand-livre` est réservée. `confronter` compte les révisions par système, publications par sens, entrées relâchées, examens par avis, instances, sans proposition. Le format `observatoire.examen/1` admet l'objet `constitution`, dans une instance, sous le nom de sa version ; `verifier` refuse un tel examen dans le dépôt. Module `revisions` ; D7 et D11 étendues ; point d'extension E5 ; critère P12 ; vingt et un invariants. Décisions ratifiées avant la rédaction : plan du jalon J5b, V1 à V4. Archive : `archives/SKILL-v1.5.0.md`.

**1.7.0** (2026-11-28) : dimension D13 active, le dépôt observé, jalon J6 du passage du dépôt au troisième ordre, la clôture autotélique (`EVOLUTION.md`, sections 10.8 et 10.9). Commande `depot [--depuis AAAA-MM-JJ] [--json]` : la gouvernance du dépôt lue dans l'historique Git de la branche courante du clone, en premier parent, et dans son CHANGELOG, hors ligne, sans jeton ; par pull request fusionnée par merge commit, le délai de son plus ancien commit à sa fusion, ses reprises, les points hors plan que sa ligne « Décisions ratifiées » dit ratifiés, et sa consignation, pull request de branche `docs/ratification-<n>`, avec son délai ; des comptes, médiane et maximum, et les consignations en attente, recalculés à chaque appel ; un clone superficiel est signalé. Rien n'est écrit, ni journal, ni enveloppe, ni proposition ; un nombre que le CHANGELOG ne dit pas reste inconnu ; les refus de la CI se déclarent non mesurés. Module `depot` ; critère P13 ; vingt-quatre invariants. Décisions ratifiées avant la rédaction : plan du jalon J6, Z1 à Z3. Archive : `archives/SKILL-v1.6.0.md`.

**1.8.0** (2026-11-29) : dimension D14 active, la confrontation des campagnes, jalon J4b du passage au troisième ordre (`EVOLUTION.md`, section 10.8), la boucle du deuxième couplage. Socle `socle-observation` 1.6.0, inclus et épinglé : la correspondance des campagnes de mesure de l'orchestrateur, le sujet `evaluateur` et l'ancre de nature `campagne`, que le relevé accepte. Module `campagnes` : `confronter` rend, par instance et par campagne, la version de la méthode évaluée, les tickets évalués, le verdict et les paires évaluées de Q et de R ; un verdict non observé ou contraire fait un candidat de la sorte nouvelle `valeur`, un par indicateur, motif `valeur-q` ou `valeur-r`, à l'orchestrateur, dès une instance ; un verdict observé ou indécidable n'en fait pas. Une proposition « valeur » se nomme `AAAA-MM-JJ-orchestrateur-c7e-valeur-q.md`, sans profondeur ni invariant ; son corps cite ses verdicts et rappelle que la valeur reste une hypothèse ; refusée, elle ne revient qu'avec une campagne nouvelle. `suivre` lit l'effet d'une proposition « valeur » ratifiée dans le premier verdict décisif, au moins dix paires, d'une campagne close sur une version qui la porte, indécidable avant. Invariants D14.INV-1 et D5.INV-2, critère P14 ; E1 et E4 le disent, la proposition par signal restant réservée. Décisions ratifiées avant la rédaction : plan du jalon J4b, B1 à B4. Archive : `archives/SKILL-v1.7.0.md`.

**1.8.1** (2026-11-29) : correctif, jalon J3f du passage au troisième ordre (`EVOLUTION.md`, section 10.8), l'acceptable de l'orchestrateur. Socle `socle-observation` 1.7.0, inclus et épinglé : sa correspondance 6.4 fait sortir les refus de la garde de l'orchestrateur et leurs réponses, sa correspondance nouvelle 6.10 les étapes de son kit dev, sans valeur nouvelle dans les listes fermées que le relevé applique. Les confrontations de l'acceptable (D8) et des kits (D9), qui ne distinguent pas les systèmes, les comptent avec ceux du binôme ; leurs modules le disent, et la recette le prouve sur un export de l'orchestrateur. Aucune dimension ni aucun invariant modifié. Archive : `archives/SKILL-v1.8.0.md`.

**1.9.0** (2026-11-30) : jalon J3g du passage au troisième ordre (`EVOLUTION.md`, section 10.8), l'acceptable du générateur, seconde moitié de « l'acceptable partout ». Socle `socle-observation` 1.8.0, inclus et épinglé : sa correspondance 6.1 fait sortir du champ d'un arbre de skills de ticket les refus de sa garde, les réponses du développeur et les étapes des kits dev et démo de son skill racine, motifs `kit-dev` et `kit-demo`, sans valeur nouvelle dans les listes fermées que le relevé applique. Les confrontations de l'acceptable (D8) et des kits (D9) les comptent avec ceux du binôme et de l'orchestrateur. D9.INV-1 étendu : un kit démo appliqué sans retour arrière déclaré compte, comme un kit test, parmi les kits sans nettoyage déclaré, le retour arrière d'un kit démo étant son nettoyage ; un kit dev n'en a pas ; la sortie de `confronter` dit « kit démo ». E1, E3 et les limites déclarées le disent ; la recette le prouve sur un export du générateur. Archive : `archives/SKILL-v1.8.1.md`.

**1.10.0** (2026-11-30) : jalon J6b du passage au troisième ordre (`EVOLUTION.md`, sections 10.7 et 10.8), le dépôt lui-même. D13.INV-4 : chaque plan de jalon cite au CHANGELOG les comptes du dépôt lus avant lui ; `depot` gagne `--jusqua <commit>`, les comptes de l'historique et du CHANGELOG de ce commit, et `--ligne`, la ligne à citer ; `controlerComptesDesPlans`, que `tools/verifier.mjs` appelle, la recalcule. D13.INV-5 : le contrat d'évolution, `EVOLUTION.md` 1.0.0, forme propre ; `lireContrat` et `controlerContrat`, que le vérificateur appelle, le comparent à sa version archivée précédente. D11 étendue : l'examen d'objet `evolution`, sa seule version, sous le nom `evolution-<version>.md` ; D11.INV-1 et D11.INV-2 le disent. Critère P15 ; vingt-huit invariants. E2 et les limites déclarées le disent. Décisions ratifiées avant la rédaction : plan du jalon J6b, K1 à K4. Archive : `archives/SKILL-v1.9.0.md`.

**1.11.0** (2026-12-06) : jalon J6c, les refus de la CI (`EVOLUTION.md`, section 10.8). D13.INV-6 : l'export versionné des contrôles de la CI, `observatoire/ci/controles.json`, au format `observatoire.ci/1` ; commande `ci importer <relevé> [--sortie <fichier>]`, qui le traduit, hors ligne, d'un relevé de l'API REST de la forge fait par `gh api` hors de l'outil (module `depot`, section 6) ; `depot` en compte les refus, par pull request et au résumé, et la ligne que cite un plan les porte quand l'export existe au commit lu ; `controlerExportCi`, que `tools/verifier.mjs` appelle, contrôle sa forme, sa couverture et ses commits. D13.INV-1 et D13.INV-3 étendues. Le premier export couvre les 114 pull requests fusionnées avant J6c : 149 commits, 120 contrôlés, 7 refusés, une fusion malgré un refus, la n° 14. `EVOLUTION.md` 1.1.0, règle `EV36`. Critère P16 ; vingt-neuf invariants. Décisions ratifiées avant la rédaction : plan du jalon J6c, F1 à F4. Archive : `archives/SKILL-v1.10.0.md`.

**1.12.0** (2026-12-07) : jalon J6d, le relevé automatisé et la règle « Local » graduée. Section 8 : la règle « Local » devient une échelle de degrés, de 0, rien au réseau, à 2, en vigueur ; au-delà, exclu. D13.INV-7 : `outils/releve-ci.mjs`, seul outil au réseau, par `gh api`, en lecture seule, sans le magasin ni les projets ; `relever`, incrémental, `--complet` sur demande ; `verifier --base <révision>`, la fidélité des entrées ajoutées ou changées, que la CI contrôle sur chaque pull request qui change l'export ; `direct`, l'état présent, que `depot --direct` montre, marqué « en direct ». `ci importer --ajout`. Critère P17 ; trente invariants. Décisions ratifiées avant la rédaction : plan du jalon J6d, M1 (b), le degré 2, M2 à M4 (a). Archive : `archives/SKILL-v1.11.0.md`.

**1.13.0** (2026-12-07) : jalon J4d, les propositions du binôme, deuxième couplage (`EVOLUTION.md`, section 10.8). D10.INV-2 : un signal au-delà de son seuil, au point V2 la moitié au moins des décisions amendées ou refusées, ou un délai médian de décision d'au moins 24 heures, sur vingt décisions d'une instance, fait un candidat de la sorte nouvelle `signal`, à `agent2dev`, dès une instance ; son corps nomme la clause du catalogue, `agent-tdd-jira` ou `agents-paralleles-gitlab`, et les mesures ; refusé, il ne revient qu'avec une instance nouvelle. D5.INV-3 : son effet, le signal recalculé sur les décisions d'Agent2Dev avant et après la version qui la porte, vingt décisions de part et d'autre. D4.INV-1 étendu à la sorte `signal` ; point d'extension E4 ; critère P18 ; trente-deux invariants. Décisions ratifiées avant la rédaction : plan du jalon J4d, S1, S2 et S4 (a), S3 (b). Archive : `archives/SKILL-v1.12.0.md`.

**1.14.0** (2026-12-07) : jalon J2b, les données réelles. D1.INV-4 : `inscrire --essai`, les contrôles de l'inscription et ce que l'observatoire lirait d'un projet, sans rien écrire. D3.INV-2 : `etat --ligne [--date AAAA-MM-JJ]`, la ligne « Instances lues », minimisée, que le développeur cite au CHANGELOG ; `controlerInstancesLues`, que `tools/verifier.mjs` appelle, en contrôle la forme. Critère P19 ; trente-quatre invariants. Décisions ratifiées avant la rédaction : plan du jalon J2b, N1, N3 et N4 (a), N2 (c). Archive : `archives/SKILL-v1.13.0.md`.

**1.15.0** (2026-12-08) : jalon J6e, le bilan de la trajectoire. D13.INV-8 : le bilan du passage au troisième ordre, `docs/troisieme-ordre/bilan.md`, figé à un commit qu'il nomme ; `controlerBilan`, que `tools/verifier.mjs` appelle, y vérifie ses comptes, ses couplages, ceux de la section 10.8 d'`EVOLUTION.md` à ce commit, les fusions de ses jalons et de leurs consignations, dans l'ordre, avec leurs points hors plan, et ses décisions de trajectoire et ses choix contre la recommandation, tous ceux que le CHANGELOG de ce commit marque. Critère P20 ; trente-cinq invariants. Décisions ratifiées avant la rédaction : plan du jalon J6e, B1, B3 et B4 (a), B2 révisé, les décisions et les choix ancrés au CHANGELOG. Archive : `archives/SKILL-v1.14.0.md`.

**1.16.0** (2026-12-11) : dimension D15 active, le dépôt de tickets, jalon J2d, la recette transverse. La règle du développeur, « Il ne doit pas y avoir d'ajout au dépôt du client », que J2c a mise dans chaque skill, gagne les deux outils de l'observatoire qui touchent aux projets : l'export du binôme, `export-binome.mjs`, passe d'abord la garde du dépôt de tickets de l'orchestrateur, `outils/depots.mjs`, importée du clone, et s'arrête sans rien écrire hors d'un dépôt de tickets conforme (D15.INV-1) ; `inscrire` et son essai n'acceptent que le dépôt de tickets d'une application, jamais un dépôt de l'application (D15.INV-2). D7.INV-2 précisé, le projet étant le dépôt de tickets ; critère P21 ; trente-sept invariants. Décision ratifiée avant la rédaction, plan du jalon J2d : T3 (a), une dimension à lui, comme les autres systèmes. Archive : `archives/SKILL-v1.15.0.md`.

**1.17.0** (2026-12-13) : jalon J6f, le débit de la ratification (`EVOLUTION.md` 1.2.0, EV37). D13.INV-9 : une pull request de jalon déclare ses points hors plan dans sa section du CHANGELOG, « Points hors plan : N », que sa consignation ratifie au même nombre, et porte au plus dix points hors plan et deux mille lignes relisibles, ou un plan révisé avant la fusion ; `controlerPullRequest`, que `tools/verifier.mjs --base` appelle dans la CI de la pull request, la contrôle contre sa base, et `controlerPlafonds` la concordance des consignations ; `lignesRelisibles` compte les lignes d'un diff hors des fichiers générés et archivés ; la commande `depot` et la ligne qu'un plan cite nomment, dès qu'une section déclare, les pull requests au-delà du plafond, « au-delà du plafond : … », sinon elles ne changent pas. Critère P22 ; trente-huit invariants. Décisions ratifiées avant la rédaction : plan du jalon J6f, P2 avec le plafond de dix points et deux mille lignes, son contrôle par l'option 4 du comparatif et le segment de l'option 2. Archive : `archives/SKILL-v1.16.0.md`.

**1.17.1** (2026-12-13) : correctif, jalon J6g. Les comptes du débit des jalons (D13.INV-9) s'accordent, 0 et 1 au singulier : « 1 point hors plan », « 1 ligne relisible », dans le refus d'une pull request au-delà du plafond, celui d'une consignation qui ne concorde pas et la ligne « plafond des jalons » de la commande `depot`. Aucune dimension ni aucun invariant modifié. Décision ratifiée avant la rédaction : plan du jalon J6g, le correctif de l'accord, la cascade de l'orchestrateur dans une deuxième livraison. Archive : `archives/SKILL-v1.17.0.md`.

**1.18.0** (2026-12-13) : jalon J6h, la cascade des références (`EVOLUTION.md` 1.3.0, EV38), P3 de l'analyse du dépôt du 12 décembre 2026. D13.INV-10 : une version qui ne fait que suivre ses références commence son entrée de journal par « correctif de références », et la section du CHANGELOG de sa pull request la nomme, « Cascade : … » ; `certifierCascades`, que `tools/verifier.mjs --base` appelle dans la CI de la pull request, la certifie contre sa base, ses fichiers ne changeant que par sa version, par celles qu'elle monte et par des empreintes ; `controlerCascades` contrôle les versions nommées ; la commande `depot` et la ligne qu'un plan cite comptent, dès qu'une section en nomme, les correctifs de références, sinon elles ne changent pas. Critère P23 ; trente-neuf invariants. Décisions ratifiées avant la rédaction : plan du jalon J6h, les options 2 et 3 du comparatif de P3, l'option 1 en pratique, l'option 6 préparée. Archive : `archives/SKILL-v1.17.1.md`.

**1.18.1** (2026-12-14) : correctif, jalon L2, le contexte à l'activation (`EVOLUTION.md` 1.4.0, EV39), P4 de l'analyse du dépôt du 12 décembre 2026. Le journal de révision passe dans `JOURNAL.md`, transmis avec le skill et lu sur demande : le point d'entrée n'en garde que l'entrée de sa version, et son activation perd environ 20 600 caractères, le quart de son corps activé. D13.INV-10 lit le journal là où il vit : `controlerCascades` cherche l'entrée d'une version nommée au CHANGELOG dans le fichier que déclare son manifeste, `journal`, ou dans son point d'entrée ; `certifierCascades` certifie un correctif de références dont le point d'entrée ne garde que l'entrée de sa version, celle de la précédente s'en retirant, et passer son journal à part n'est jamais un correctif de références. Aucune dimension ni aucun invariant ajouté ; un test de plus dans sa recette. Décisions ratifiées avant la rédaction : plan du jalon L2, l'option 1 du comparatif de P4 pour chaque skill, à sa prochaine version. Archive : `archives/SKILL-v1.18.0.md`.
<<<FIN JOURNAL.md>>>

<<<FICHIER socle-observation/SKILL.md>>>
---
name: socle-observation
description: Socle d'observation partagé. Il fixe l'enveloppe commune des observations, propositions, décisions et écarts qu'un système de second ordre du dépôt rend observables aux autres, au sens du troisième ordre (EVOLUTION.md, section 10) : schéma fermé, journal en ajout seul et chaîné, minimisation, correspondances avec les formats existants. À lire avant d'exporter les observations d'un système vers le milieu commun.
version: 1.8.0
---

# Socle d'observation, version 1.8.0

Ce socle est le milieu commun du premier couplage du troisième ordre, entre systèmes (`EVOLUTION.md`, section 10.3) : chaque système de second ordre du dépôt y rend observables ses observations, ses propositions, ses décisions et ses écarts, dans une même enveloppe, sans changer ses propres formats. Un système dont la dimension d'export est active l'inclut à l'identique, à une version épinglée ; un système dont l'export est encore réservé le référence. En 1.8.0, `generateur-skill-ticket` et `orchestrateur-c7e` l'incluent et exportent leurs observations, l'orchestrateur aussi ses campagnes de mesure closes, et chacun les refus de sa garde et les étapes de ses kits ; `observatoire` l'inclut, relève les journaux d'enveloppes de tous les systèmes, et exporte pour le binôme Agent2Dev et Agent2Test, dont le code se construit hors du dépôt, les refus, les kits, les décisions aux points de validation et les révisions de la constitution de leurs livrables. Un système ne redéfinit jamais une règle du socle : il peut seulement la préciser pour ses propres formats.

Les identifiants du socle commencent par `SO` (`SO3.INV-1`), pour ne jamais se confondre avec ceux d'une spécification, qui commencent par `D`, ni avec ceux du socle back-front, qui commencent par `SC`, ni avec ceux du socle de l'acceptable, qui commencent par `SA`.

Les invariants du socle sont en vigueur dans un système dès que sa dimension d'export est active et que ses tests les prouvent : dans le générateur de skills de ticket depuis sa version 1.3.0, dans l'orchestrateur C7E depuis sa version 3.7.0, et dans l'export du binôme de l'observatoire depuis sa version 1.2.0.

## 1. Vue d'ensemble

```mermaid
flowchart LR
  subgraph INSTANCE["Instance : un projet, sur le poste"]
    GEN["générateur de skills de ticket<br/>champ, relevé, registre d'apprentissage"]
    C7E["orchestrateur C7E<br/>registre des concepts, registre des écarts,<br/>campagnes de mesure closes"]
    BIN["binôme Agent2Dev et Agent2Test<br/>rubriques acceptable, kits et points des livrables"]
    SEL["sel de l'instance<br/>jamais exporté"]
    EXP["export selon SO4<br/>un outil par système ; celui de l'observatoire pour le binôme"]
    J[("journaux d'enveloppes, un par système<br/>socle-observation.enveloppe/1")]
  end
  OBS["observatoire, sur le poste"]
  GEN --> EXP
  C7E --> EXP
  BIN --> EXP
  SEL --> EXP
  EXP --> J
  J -.->|"ajout seul, minimisé"| OBS
```

Les formats sources restent ce qu'ils sont, là où ils sont : l'export les traduit, il ne les remplace pas.

## 2. Registre des dimensions du socle

| ID | Dimension | Statut 1.7.0 |
|---|---|---|
| SO1 | Enveloppe : schéma fermé, ordres et niveaux | active |
| SO2 | Chaînage : journal en ajout seul | active |
| SO3 | Minimisation : ce qui peut sortir d'une instance | active |
| SO4 | Correspondances avec les formats du générateur, de l'orchestrateur et du binôme | active |

## 3. SO1 : enveloppe

### 3.1 Schéma

Une enveloppe par ligne, au format `socle-observation.enveloppe/1` :

```json
{
  "schema": "socle-observation.enveloppe/1",
  "numero": 12,
  "date": "2026-11-24T09:00:00Z",
  "systeme": { "nom": "generateur-skill-ticket", "version": "1.3.0" },
  "instance": "9f2c…",
  "ordre": "OC2",
  "niveau": "N2",
  "type": "proposition",
  "motif": "possibilite-inconnue",
  "sujet": "observateur-N2",
  "source": { "format": "skill-ticket.observation/1", "journal": "5e0d…", "numero": 7 },
  "precedent": "4b1e…",
  "nature": "proposition",
  "profondeur": "meso-contrats",
  "cible": "instance",
  "ancre": { "nature": "noeud", "ref": "c07a…" },
  "preuve": { "nature": "enregistrements", "ref": "5" }
}
```

| Champ | Requis | Valeurs |
|---|---|---|
| `schema` | oui | `socle-observation.enveloppe/1` |
| `numero` | oui | entier, 1 pour la première ligne, puis consécutif |
| `date` | oui | UTC, `AAAA-MM-JJTHH:MM:SSZ`, jamais antérieure à celle de la ligne précédente |
| `systeme` | oui | `{ nom, version }` : la spécification qui exporte, à sa version |
| `instance` | oui | empreinte du sel de l'instance (section 5) |
| `ordre` | oui | `OC1`, `OC2`, `OC3` |
| `niveau` | oui | `N1`, `N2`, `N3`, `humain` |
| `type` | oui | `observation`, `proposition`, `decision`, `refus`, `derogation`, `ecart` |
| `motif` | oui | minuscules et tirets (`possibilite-inconnue`), le même pour un même écart d'une instance à l'autre |
| `sujet` | oui | un rôle : `developpeur`, `referent`, `testeur`, `evaluateur`, `agent:<spécification>`, `observateur-N2`, `observateur-N3`, `observateur-externe` |
| `source` | oui | `{ format, journal, numero }` : le format source ; le journal source, empreinte salée de sa clé, présent pour un format qui tient plusieurs journaux dans une instance, comme le champ d'observation du générateur, un par ticket, absent pour un format à journal unique ; le numéro de l'enregistrement traduit dans ce journal |
| `precedent` | oui | empreinte de la ligne précédente, `null` pour la première (section 4) |
| `nature` | non | valeur de la liste fermée du format source : verdict d'une observation, nature d'un retour ou d'un relevé, statut d'un concept |
| `profondeur` | non | `macro`, `meso-contrats`, `meso-composants`, `micro` |
| `cible` | non | `instance` (ce qui relève du projet) ou `specification` (ce qui relève d'une spécification du dépôt) |
| `invariant` | non | identifiant d'un invariant d'une spécification du dépôt, préfixé par son nom (`orchestrateur-c7e:D6.INV-3`, `socle-acceptable:SA2.INV-1`) |
| `ancre` | non | `{ nature, ref }` ; nature : `noeud`, `critere`, `ca`, `scenario`, `fichier`, `commit`, `contrat`, `option`, `ticket`, `concept`, `kit`, `constitution`, `campagne` |
| `preuve` | non | `{ nature, ref }` ; nature : `test`, `commande`, `commit`, `fichier`, `enregistrements`, `rapport`, `champ`, `arbre` |
| `decision` | non | `{ valeur, vise }` : `retenue`, `refusee` ou `amendee`, et le numéro de l'enveloppe visée : une proposition, ou le refus auquel répond une dérogation ou un faux refus (section 6.5) |
| `mesure` | non | `{ nom, valeur }` : une mesure que définit une correspondance, son nom en minuscules et tirets, sa valeur un entier positif ou nul, calculé à la source (section 6.7) |

Le type `refus` appartient au modèle de l'acceptable, couplage 3 du troisième ordre : seule la correspondance des rubriques `acceptable` du binôme le produit (section 6.5), avec les dérogations et les faux refus qui y répondent. La clé `cible: specification` désigne ce qui doit pouvoir remonter jusqu'au dépôt.

### 3.2 Ordres et niveaux

Chaque enveloppe porte l'ordre cybernétique de la boucle qui l'a produite et le niveau de l'observateur, au sens d'`EVOLUTION.md`, section 10 :

| Niveau | Ordre | Exemples |
|---|---|---|
| `N1` | `OC1` | verdict conforme ou écart sur le travail ; désaccord entre deux nœuds |
| `N2`, `N3` | `OC2` | proposition d'adaptation de la méthode ; examen d'une proposition ; mise en veille d'un motif ; examen d'une révision de la constitution, par un observateur extérieur (`N3`) ; verdict d'une campagne de mesure de la méthode (`N2`) et évaluation d'un ticket de la campagne par un modèle (`N3`) |
| `humain` | celui de la boucle où la personne intervient | correction ou ratification d'un travail (`OC1`) ; décision sur une proposition de méthode, publication d'une constitution, évaluation d'un ticket d'une campagne par une personne (`OC2`) |

L'ordre `OC3` est réservé aux enregistrements de l'écosystème, que tiendra l'observatoire du dépôt : aucun système ne l'émet.

### 3.3 Invariants

- **SO1.INV-1** : une observation qui sort d'un système le fait dans une enveloppe `socle-observation.enveloppe/1`, au schéma fermé ; un champ inconnu, une valeur hors liste ou un champ requis absent la fait refuser, et rien n'est écrit. Contrôle : test de l'export du système, sur des enveloppes mal formées.
- **SO1.INV-2** : chaque enveloppe déclare son ordre et son niveau selon la table de la section 3.2 : le niveau `N1` avec l'ordre `OC1`, les niveaux `N2` et `N3` avec l'ordre `OC2` ; aucun niveau ne dépasse `N3`, et aucun système n'émet l'ordre `OC3`. Contrôle : test de l'export, sur chaque type d'enregistrement source.

## 4. SO2 : chaînage

### 4.1 Règles

- Un journal d'enveloppes est un fichier JSONL tenu par le système qui exporte, à l'emplacement que fixe sa dimension d'export, un par instance.
- Chaque ligne est l'enveloppe sous sa forme canonique : les champs dans l'ordre du tableau de la section 3.1, ceux des objets imbriqués dans l'ordre où ils y sont décrits, sans espace, encodée en UTF-8. C'est la règle du champ d'observation du générateur.
- `precedent` est l'empreinte SHA-256, en 64 caractères hexadécimaux minuscules, de la ligne précédente telle qu'elle est écrite ; `null` pour la première.
- La tête du journal, fichier tenu à côté de lui, porte l'empreinte de sa dernière ligne : une dernière ligne réécrite ou supprimée, que le chaînage seul ne relève pas, s'y relève.
- Seul l'export du système écrit le journal et sa tête ; il les vérifie avant chaque ajout.

### 4.2 Invariants

- **SO2.INV-1** : un journal d'enveloppes est en ajout seul : chaque ligne porte son numéro, consécutif, sa date en UTC, jamais antérieure à la précédente, et l'empreinte de la ligne précédente sous sa forme canonique ; une ligne réécrite, insérée ou supprimée se relève, et un journal rompu refuse tout ajout. Contrôle : test de l'export sur un journal altéré à la main.

## 5. SO3 : minimisation

### 5.1 Règles

- **Sel de l'instance** : un secret aléatoire de 32 octets, tiré à la première exportation, gardé dans l'instance par le système qui exporte, jamais exporté ni versionné. Il s'écrit en 64 caractères hexadécimaux minuscules, et c'est sous cette forme qu'il entre dans les empreintes.
- **Instance** : `instance` est l'empreinte SHA-256 du sel ; deux systèmes d'une même instance qui partagent son sel la désignent de la même façon.
- **Références** : toute référence propre à l'instance (clé de ticket, nœud, critère, scénario, chemin, commit, nom) sort sous la forme de son empreinte salée, SHA-256 du sel suivi de `:` et de la référence. Un numéro d'enregistrement d'un journal de l'instance n'en est pas une, et sort tel quel ; une liste de numéros sort sans espace, séparée par des virgules. Seul un identifiant défini par une spécification du dépôt sort en clair : un invariant, un concept du registre de départ de l'orchestrateur, une catégorie de méso-contrat.
- **Texte** : aucun texte libre ne sort. Résumés, commentaires, constats, raisons, contenus de retour et propositions rédigées restent dans l'instance, où l'enveloppe les retrouve par sa `source`.
- **Personnes** : le sujet est un rôle ; le nom d'un relecteur, d'un développeur, d'un testeur, d'un référent ou d'un évaluateur reste dans l'instance, comme le modèle d'un évaluateur ou d'un examinateur.
- **Mesures** : une mesure n'est qu'un entier, sous un nom que définit une correspondance ; elle ne porte ni texte, ni référence, ni nom, et ne se rapporte jamais à une personne nommée : son sujet reste un rôle.

### 5.2 Invariants

- **SO3.INV-1** : aucune enveloppe ne porte de texte libre, ni code, ni texte de ticket, ni commentaire, ni secret : seulement un motif en minuscules et tirets, des valeurs de listes fermées, des numéros, des mesures entières sous un nom que définit une correspondance, des identifiants définis par une spécification du dépôt et des empreintes. Contrôle : test de l'export, qui confronte chaque enveloppe produite à cette liste.
- **SO3.INV-2** : aucune enveloppe ne nomme une personne, un client ou un projet : l'instance se désigne par l'empreinte de son sel, le sujet par un rôle, et toute référence propre à l'instance par son empreinte salée ; le sel ne sort jamais. Contrôle : test de l'export sur des sources qui portent noms, clés et chemins.

## 6. SO4 : correspondances

Une correspondance dit comment un enregistrement d'un format source devient une enveloppe. Les empreintes salées de la section 5 s'appliquent partout où une référence de l'instance apparaît ; elles ne sont pas répétées dans les tableaux.

La date d'une enveloppe est celle de l'enregistrement qu'elle traduit, pour un événement du registre des concepts celle du commit qui le porte, pour un refus, une réponse, une étape d'un kit, un point de validation ou une révision de la constitution du binôme celle que porte sa rubrique, ou celle de la ligne précédente du journal si elle est plus récente : un enregistrement exporté après d'autres, plus récents, par exemple venu d'une branche fusionnée plus tard, prend la date de la dernière enveloppe, et le journal reste dans l'ordre du temps. Un export fusionne par date les enregistrements nouveaux de ses journaux sources, sans jamais changer leur ordre dans un même journal ; à date égale, le journal que le système range le premier passe d'abord. Une preuve ne garde que sa nature et sa référence : tout autre champ, comme un extrait, reste dans l'instance.

### 6.1 Générateur : champ d'observation `skill-ticket.observation/1`

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` |
|---|---|---|---|---|---|
| `observation`, ordre 1, `conforme` | `observation` | `OC1`, `N1` | `conforme` | le motif de l'enregistrement, sinon `conforme` | `agent:generateur-skill-ticket` |
| `observation`, ordre 1, `ecart` | `ecart` | `OC1`, `N1` | `ecart` | le motif de l'enregistrement, sinon `ecart` | `agent:generateur-skill-ticket` |
| `observation`, ordre 2 | `proposition`, ou `observation` pour `conforme` | `OC2`, `N2` | le verdict | le motif de l'enregistrement | `observateur-N2` |
| `observation`, ordre 3 | `observation` | `OC2`, `N3` | le verdict : `fondee`, `infondee`, `veille`, `bilan` | le motif examiné, sinon le verdict | `observateur-N3` |
| `retour`, `correction` | `observation` | `OC1`, `humain` | `correction` | le motif de la correction | `developpeur` |
| `retour`, `choix` | `decision` | `OC2`, `humain` sur une proposition d'ordre 2, sinon `OC1`, `humain` | `choix` | le motif de la proposition visée, sinon `choix` | `developpeur` |
| `retour`, `ratification` | `decision` | `OC1`, `humain` | `ratification` | `ratifie`, ou `non-ratifie` | `developpeur` |
| `ecart` | `ecart` | `OC1`, `N1` | `desaccord` pour un désaccord entre nœuds, sinon `ecart` | `desaccord-entre-noeuds`, sinon `ecart-invariant-projet` | `agent:generateur-skill-ticket` |
| `refus` | `refus` | `OC1`, `N1` | la garde : `commandes`, `ecriture`, `perimetre`, `lecons` | `refus-` suivi de la garde | `agent:generateur-skill-ticket` |
| `retour`, `derogation` | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | `developpeur` |
| `retour`, `faux-refus` | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | `developpeur` |
| `kit`, `remis` | `observation` | `OC1`, `N1` | `remis` | `kit-dev` ou `kit-demo` | `agent:generateur-skill-ticket` |
| `kit`, `validé` | `decision` | `OC1`, `humain` | `validation` | celui de la remise | `developpeur` |
| `kit`, `appliqué`, `échec`, `retour arrière` | `observation` | `OC1`, `humain` | `applique`, `echec`, `retour-arriere` | celui de la remise | `developpeur` |

- Un projet a un champ par ticket : chaque enveloppe du champ porte `source.journal`, l'empreinte salée de la clé du ticket, le nom de son dossier sous `docs/demandes/`, même quand le projet n'a encore qu'un ticket.
- Un enregistrement `action` n'est pas traduit : c'est un travail, non une observation.
- `ancre` reprend l'ancre de l'enregistrement ; un retour qui vise une action, correction ou choix entre ses options, prend celle de l'action. `preuve` reprend sa preuve.
- `decision` porte la décision d'un choix sur une proposition d'ordre 2 : `retenue` ou `refusee`, et le numéro de l'enveloppe de la proposition.
- `profondeur` se déduit de l'ancre, selon la règle du module `apprentissage` du générateur : critère et critère d'acceptation en `macro`, contrat et option en `meso-contrats`, nœud et scénario en `meso-composants`, fichier et commit en `micro`.
- Un désaccord entre nœuds porte `invariant` : `orchestrateur-c7e:D6.INV-3`.
- `cible` vaut `instance`, sauf pour un refus et sa réponse, ci-dessous.

Depuis 1.8.0, le champ tient aussi les refus de la garde de l'arbre, les réponses du développeur et les étapes des kits dev et démo du skill racine (`generateur-skill-ticket`, D10 ; socle de l'acceptable, sections 9 et 11) :

- Un refus porte `invariant`, la première règle qu'il cite, celles du socle de l'acceptable en tête, préfixée comme en section 6.4, et `cible` `specification` ; une règle du projet reste dans l'instance, sans `invariant`, et `cible` vaut `instance`. Son ancre est celle du nœud qui agit, sa profondeur celle d'un nœud.
- Une réponse, dérogation ou faux refus, porte `decision`, `amendee` ou `refusee`, et le numéro de l'enveloppe du refus qu'elle vise, avec l'invariant, la cible, l'ancre et la profondeur de ce refus. Un refus a au plus une réponse ; une dérogation ne répond qu'à un refus qui ne cite aucune règle du dépôt.
- Une étape de kit a pour ancre le kit, `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch, qui relie les étapes d'un même kit, comme en section 6.10 ; `cible` vaut `instance`, sans `invariant` ni `profondeur`. Une validation porte `decision`, `retenue`, et le numéro de l'enveloppe de la remise ; un échec est une seule enveloppe, retour arrière de la fabrication compris.
- L'objet refusé, le nom et le motif d'une réponse, le chemin d'un kit et l'empreinte de son patch ne sortent pas.
- La comparaison de la démo, relevée au champ par la racine, n'y fait que des observations d'ordre 1, sur l'ancre de chaque scénario, que la première ligne du tableau traduit : elle n'a pas de correspondance propre.

### 6.2 Générateur : registre d'apprentissage `generateur.apprentissage/1`

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif`, `profondeur` | `cible` | `sujet` |
|---|---|---|---|---|---|---|
| `releve` | `observation` | `OC2`, `N2` | la nature de l'entrée (`possibilite-inconnue`, `categorie-inadaptee`…) | ceux de l'entrée | `specification` pour la cible `generateur`, `instance` pour `referentiel` | `agent:generateur-skill-ticket` |
| `proposition` | `proposition` | `OC2`, `N2` | `recurrence` | ceux de la proposition | comme ci-dessus | `agent:generateur-skill-ticket` |
| `decision` | `decision` | `OC2`, `humain` | `decision` | ceux de la proposition visée | celle de la proposition visée | `developpeur` |

Le registre est le seul journal de son format dans une instance : ses enveloppes n'ont pas de `source.journal`. L'ancre d'un relevé est le ticket (`ticket`) ; sa preuve garde sa nature (`fichier`, `champ`, `commit`, `commande`, `arbre`). Une proposition porte en preuve les numéros des relevés qui la fondent (`enregistrements`) ; une décision porte `decision`, avec le numéro de l'enveloppe de la proposition visée. La raison d'une décision et le nom de qui l'a prise restent dans le registre.

### 6.3 Orchestrateur : registre des concepts `docs/c7e/concepts.json`

Le registre est un fichier, non un journal : ses événements se constatent entre deux versions commitées du fichier.

| Événement | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` |
|---|---|---|---|---|---|
| entrée ajoutée au statut `proposed` | `proposition` | `OC2`, `N2` si elle cite l'observation qui la fonde, sinon `OC2`, `humain` | `proposed` | `concept-` suivi du domaine de l'identifiant, en minuscules et tirets | `agent:orchestrateur-c7e`, ou `developpeur` |
| promotion à `experimental` ou à `validated` | `decision` | `OC2`, `humain` | le nouveau statut | celui de l'entrée | `referent` |
| retrait d'une entrée | `decision` | `OC2`, `humain` | `retire` | celui de l'entrée | `referent` |

L'ancre est le concept (`concept`) : en clair pour un concept du registre de départ, par son empreinte salée pour les autres. Une promotion porte `decision` avec la valeur `retenue`, un retrait avec la valeur `refusee`. `cible` vaut `instance`.

### 6.4 Orchestrateur : registre des écarts `docs/c7e/registre-ecarts.md`

| Ligne source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| décision « respecter » | `ecart` | `OC1`, `N1` | `respecter` | `ecart-` suivi de l'invariant concerné en minuscules et tirets, sinon `ecart-invariant-projet` | `agent:orchestrateur-c7e` | — |
| dérogation validée par un nom | `derogation` | `OC1`, `humain` | `derogation` | comme ci-dessus | `referent` | — |
| refus, décision « refus » | `refus` | `OC1`, `N1` | la garde : `commandes`, `ecriture`, `perimetre`, `lecons` | `refus-` suivi de la garde | `agent:orchestrateur-c7e` | — |
| réponse à un refus, « dérogation validée par » un nom | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | `referent` | `amendee`, et le numéro de l'enveloppe du refus |
| réponse à un refus, « faux refus déclaré par » un nom | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | `referent` | `refusee`, et le numéro de l'enveloppe du refus |

L'ancre est le ticket (`ticket`). `invariant` porte l'invariant concerné quand c'est un invariant d'une spécification du dépôt, préfixé par son nom ; un invariant du projet reste dans l'instance. Le nom qui valide une dérogation n'en sort pas. `cible` vaut `instance`.

Depuis 1.7.0, le registre tient aussi les refus de la garde de l'orchestrateur et les réponses d'un humain (`orchestrateur-c7e`, D13 ; socle de l'acceptable, section 9) :

- Un refus porte la décision `refus`, et sa cellule « Écart constaté », `refus <garde> : <objet>`, donne la garde, sa nature ; une réponse cite la ligne de son refus, `réponse au refus de la ligne <n>`, `n` étant le rang du refus dans le registre, et porte `decision`, qui vise l'enveloppe de ce refus.
- `invariant` est la première règle que cite le refus, celles du socle de l'acceptable en tête, préfixée comme en section 6.5 : `SA` par `socle-acceptable`, `D` par `orchestrateur-c7e`, `SC` par `socle-back-front`, `SO` par `socle-observation`. Une réponse porte l'invariant de son refus. Avec un invariant, `cible` vaut `specification` : un refus éprouve une règle du dépôt ; une règle du projet reste dans l'instance, sans `invariant`, et `cible` vaut `instance`.
- L'objet refusé, le nom et le motif d'une réponse ne sortent pas.
- Un refus s'exporte dès sa ligne commitée ; sa réponse s'ajoute plus tard. Un refus a au plus une réponse ; une dérogation ne répond qu'à un refus qui ne cite aucune règle du dépôt, aucune règle du socle de l'acceptable ni de la méthode ne se dérogeant. Une réponse qui enfreint ces règles, ou qui ne vise pas un refus, rend la source fautive.

### 6.5 Binôme : rubriques `acceptable` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

Le binôme n'a pas d'outil dans le dépôt, qui tient sa spécification et ses formats, pas son code : l'outil d'export du binôme, que porte l'observatoire (`observatoire`, module `export-binome`), traduit pour lui la rubrique `acceptable` d'un livrable d'Agent2Dev ou d'un journal de tests d'Agent2Test que le développeur lui désigne. Chaque refus de la rubrique est un enregistrement, et chaque réponse à un refus en est un autre.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| refus | `refus` | `OC1`, `N1` | la garde : `perimetre`, `ecriture`, `commandes`, `lecons` | `refus-` suivi de la garde | `agent:agent2dev`, ou `agent:agent2test` | — |
| réponse `deroger` | `derogation` | `OC1`, `humain` | `derogation` | celui du refus visé | le rôle qui répond | `amendee`, et le numéro de l'enveloppe du refus |
| réponse `faux-refus` | `decision` | `OC1`, `humain` | `faux-refus` | celui du refus visé | le rôle qui répond | `refusee`, et le numéro de l'enveloppe du refus |

- `systeme` est le système qui a produit l'enregistrement, `agent2dev` ou `agent2test`, à la version de spécification que porte la source (`versions.specification`) : l'outil de l'observatoire exporte pour lui, sans se substituer à lui.
- `date` est celle que la rubrique porte pour le refus ou pour la réponse, l'horodatage de sa ligne de journal à la seconde, bornée par la ligne précédente du journal d'enveloppes comme partout.
- Un projet a un livrable par demande, et un journal de tests par campagne : chaque enveloppe porte `source.journal`, l'empreinte salée de la clé de la demande pour un livrable, de l'identifiant de la campagne pour un journal de tests ; `source.numero` est le numéro `n` de l'enregistrement, celui de sa ligne dans le journal du système. Les enregistrements d'une même source s'exportent dans l'ordre de leur numéro ; plusieurs sources d'un même système se fusionnent par date, et, à date égale, celle dont la clé vient la première dans l'ordre des points de code passe d'abord.
- `ancre` est la demande (`ticket`), par l'empreinte salée de sa clé, `demande.cle`.
- `invariant` est la première règle que cite le refus, celle du noyau quand il en cite une, préfixée par la spécification qui la définit : `SA` par `socle-acceptable`, `D` par le système qui refuse, `SC` par `socle-back-front`, `SO` par `socle-observation` ; une règle déjà préfixée garde son préfixe. Une réponse porte l'invariant de son refus.
- `cible` vaut `specification` : un refus éprouve une règle du dépôt.
- Le rôle qui répond est le sujet : `developpeur` ou `referent` pour Agent2Dev ; `testeur`, ou `referent` pour le référent qualité, pour Agent2Test.
- Une dérogation porte `decision` avec la valeur `amendee` : le refus reste fondé, et l'action passe une fois ; un faux refus, avec la valeur `refusee` : le refus est déclaré infondé, et l'action reste refusée.
- L'objet refusé ne sort pas : la règle le désigne, et un objet propre à une constitution est une référence de l'instance. Le motif d'une réponse, et le nom de qui l'a donnée, restent dans le journal du système.
- Les enveloppes s'écrivent dans le projet de l'application, un journal par système, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, sous le sel de son instance : les refus d'Agent2Test, écrits dans son propre projet, relèvent de l'instance de l'application qu'il teste.
- Une réponse s'exporte quand elle paraît dans la rubrique : un refus exporté sans réponse garde son enveloppe, et celle de sa réponse s'ajoute plus tard.

### 6.6 Binôme : rubriques `kits` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

L'outil d'export du binôme traduit de même la rubrique `kits` (socle de l'acceptable, section 11 ; `agent2dev` et `agent2test`, module `kit`). Chaque étape d'un kit est un enregistrement, à sa ligne de journal : la remise, la validation, l'application, ou son échec, et le retour arrière.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| remise | `observation` | `OC1`, `N1` | `remis` | `kit-` suivi de l'environnement | `agent:agent2dev`, ou `agent:agent2test` | — |
| validation | `decision` | `OC1`, `humain` | `validation` | celui de la remise | le rôle qui valide | `retenue`, et le numéro de l'enveloppe de la remise |
| application | `observation` | `OC1`, `humain` | `applique`, ou `echec` | celui de la remise | le rôle qui déclare | — |
| retour arrière | `observation` | `OC1`, `humain` | `retour-arriere` | celui de la remise | le rôle qui déclare | — |

- `motif` : `kit-dev` pour un kit dev, `kit-test` pour un kit test ; le même pour chaque étape d'un kit.
- `ancre` est le kit : `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch ; elle relie les étapes d'un même kit d'une enveloppe à l'autre.
- `systeme`, `date` et `source` suivent la section 6.5 : chaque étape porte le numéro `n` et la date de sa ligne de journal ; les refus et les étapes d'une même source s'exportent ensemble, dans l'ordre de leur numéro.
- `cible` vaut `instance`, et aucune enveloppe de kit ne porte d'`invariant` : une application n'éprouve aucune règle ; un kit refusé à sa confrontation n'est pas remis, et son refus passe par la rubrique `acceptable`.
- Un échec, déclaré « échec, retour arrière fait », est un seul enregistrement, de nature `echec` : le retour arrière que la fabrication a fait y est compris, et ne fait pas d'autre enveloppe.
- Le sujet est le rôle que porte la rubrique : `developpeur` pour Agent2Dev ; `testeur` ou `developpeur` pour Agent2Test.
- Ni le scénario, ni la campagne, ni l'empreinte du patch, ni le commentaire d'un échec ne sortent en clair : l'ancre et `source.journal` les désignent par leur empreinte salée.
- Une étape s'exporte quand elle paraît dans la rubrique : une remise exportée sans validation garde son enveloppe, et celles des étapes suivantes s'ajoutent plus tard ; une étape exportée ne change plus.

### 6.7 Binôme : rubrique `points` de `agent2dev.livrable/1`

L'outil d'export du binôme traduit aussi la rubrique `points` d'un livrable d'Agent2Dev (`agent2dev`, module `journal`, section 4.1) : chaque présentation d'un point de validation, V0 à V5, est un enregistrement, et sa décision en est un autre. Ils portent deux signaux du deuxième couplage du troisième ordre (`EVOLUTION.md`, section 10.6) : les décisions du point V2, sur les critères et les scénarios, et les délais de décision.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` | `mesure` |
|---|---|---|---|---|---|---|---|
| présentation | `observation` | `OC1`, `N1` | `presente` | `point-` suivi du point, en minuscules : `point-v2` | `agent:agent2dev` | — | — |
| décision | `decision` | `OC1`, `humain` | la valeur de la décision : `valider`, `corriger`… | celui de la présentation | le rôle qui décide | `retenue`, `amendee` ou `refusee`, et le numéro de l'enveloppe de la présentation | `delai-decision`, en secondes |

- La valeur d'une décision donne celle de `decision` : `retenue` pour `valider`, `confirmer`, `choisir` et `accepter` ; `amendee` pour `corriger`, `repondre`, `ajuster` et `recalculer` ; `refusee` pour `rejeter`.
- `mesure` vaut `{ "nom": "delai-decision", "valeur": … }` : le délai de la présentation à la décision, en secondes entières, calculé sur les dates que porte la rubrique. La date d'une enveloppe peut être avancée pour garder le journal dans l'ordre du temps (section 6) ; le délai, calculé à la source, ne l'est jamais.
- `systeme`, `date` et `source` suivent la section 6.5 ; `ancre` est la demande (`ticket`), par l'empreinte salée de sa clé ; `cible` vaut `instance`, et aucune enveloppe de point ne porte d'`invariant` : une décision n'éprouve aucune règle.
- Le sujet est le rôle que porte la rubrique, `developpeur` ; ni le canal, ni le commentaire, ni le nom de qui décide ne sortent.
- Une présentation s'exporte quand elle paraît dans la rubrique : exportée sans décision, elle garde son enveloppe, et celle de sa décision s'ajoute plus tard ; une étape exportée ne change plus.

### 6.8 Binôme : rubriques `revisions` de `agent2dev.livrable/1` et `agent2test.journal-de-tests/1`

L'outil d'export du binôme traduit enfin la rubrique `revisions` (`agent2dev` et `agent2test`, module `revision`) : les entrées du grand livre qui révisent la constitution de l'instance, sa forme propre (`EVOLUTION.md`, section 10.7). L'examen d'une version qui relâche la constitution, par un observateur sur un autre modèle, est un enregistrement ; chaque publication en est un autre.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `mesure` |
|---|---|---|---|---|---|---|
| `constitution.examinee` | `observation` | `OC2`, `N3` | l'avis : `favorable`, `reserve`, `defavorable` | `revision-constitution` | `observateur-externe` | — |
| `constitution.publiee` | `observation` | `OC2`, `humain` | le sens : `premiere`, `neutre`, `renforcement`, `relachement` | `revision-constitution` | `referent` | `relachements`, leur nombre |

- `systeme` et `date` suivent la section 6.5 : la date est celle de l'entrée du grand livre, bornée par la ligne précédente du journal d'enveloppes.
- `source.journal` est l'empreinte salée de `grand-livre`, le même pour toutes les révisions d'un système dans une instance ; `source.numero` est le numéro `n` de l'entrée au grand livre. Une révision que portent plusieurs livrables ne s'exporte qu'une fois.
- `ancre` est la constitution : `{ "nature": "constitution", "ref": … }`, l'empreinte salée de son empreinte ; elle relie l'examen d'une version à sa publication.
- `mesure` vaut `{ "nom": "relachements", "valeur": … }` : le nombre de relâchements que la publication compte, zéro pour un autre sens.
- `cible` vaut `instance`, et aucune enveloppe de révision ne porte d'`invariant` ni de `decision` : une publication est une décision humaine sans enveloppe à viser, que l'observation enregistre.
- Une publication de sens `relachement` suit, dans la rubrique, l'examen de la même empreinte : l'export refuse une rubrique qui dit autre chose.
- Ni le contenu de la constitution, ni sa version, ni les entrées relâchées, ni les preuves, ni le modèle de l'examinateur, ni la réponse à son avis ne sortent : ils restent au grand livre de l'instance.
- Une révision s'exporte quand elle paraît dans la rubrique ; une révision exportée ne change plus.

### 6.9 Orchestrateur : campagnes de mesure `docs/c7e/campagnes/<nom>/`

La campagne de mesure de l'orchestrateur (`orchestrateur-c7e`, D9) confronte la valeur annoncée de la méthode à la pratique : des paires de tickets comparables, l'un traité avec la méthode, l'autre sans, évalués par un évaluateur indépendant, et un verdict par indicateur, Q la qualité et R la maîtrise des risques, une fois toutes les paires évaluées. Une campagne ne sort qu'une fois close, d'un bloc : ses évaluations, puis ses verdicts ; une campagne en cours ne laisse rien voir de ses signes. Une évaluation donne une enveloppe par indicateur défini pour son ticket, le verdict une par indicateur.

| Enregistrement source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `mesure` |
|---|---|---|---|---|---|---|
| évaluation d'un ticket, `orchestrateur.evaluation/1`, pour un indicateur défini | `observation` | `OC2` ; `humain` pour une personne, `N3` pour un modèle | la condition : `avec`, `sans` | `valeur-q`, `valeur-r` | `evaluateur` pour une personne, `observateur-externe` pour un modèle | `milliemes`, l'indicateur de 0 à 1000 |
| verdict d'un indicateur, `orchestrateur.resultat/1` | `observation` | `OC2`, `N2` | `observe`, `non-observe`, `contraire`, `indecidable` | `valeur-q`, `valeur-r` | `agent:orchestrateur-c7e` | `paires-evaluees`, les paires où l'indicateur est défini des deux côtés |

- `systeme` est `orchestrateur-c7e`, à la version de la méthode que porte le plan de la campagne : la version évaluée, comme le binôme exporte à la version de sa source (section 6.5).
- `source.journal` est l'empreinte salée du nom de la campagne, le même pour ses évaluations et ses verdicts. `source.numero` est, pour une évaluation, le rang de son ticket dans le plan : `2i − 1` pour le ticket traité avec la méthode dans la paire de rang `i`, `2i` pour celui traité sans ; pour un verdict, 1 pour Q et 2 pour R. Les deux enveloppes d'une même évaluation partagent sa source et se distinguent par leur motif.
- `date` est celle de l'évaluation, à minuit UTC ; celle d'un verdict, la date de la dernière évaluation de la campagne ; bornée par la ligne précédente du journal d'enveloppes, comme partout. Les évaluations sortent dans l'ordre de leur numéro, puis les verdicts, Q avant R.
- `ancre` est la campagne : `{ "nature": "campagne", "ref": … }`, l'empreinte salée de son nom ; elle relie les évaluations et les verdicts d'une même campagne.
- `cible` vaut `instance` pour une évaluation, `specification` pour un verdict, qui éprouve la valeur annoncée de la méthode du dépôt. Aucune enveloppe de campagne ne porte d'`invariant`, de `decision`, de `profondeur` ni de `preuve`.
- Un indicateur que l'évaluation ne définit pas, faute de cas applicable, ne fait pas d'enveloppe ; un verdict sort pour chaque indicateur, `indecidable` sous dix paires évaluées.
- Ni les clés des tickets, ni les paires, ni la complexité et la criticité, ni le nom ou le modèle d'un évaluateur, ni les comptes de ses cas, ni le texte d'une évaluation, ni la ratification du plan ne sortent : ils restent dans la campagne, que l'enveloppe retrouve par sa `source`.
- Une campagne exportée ne change plus ; une évaluation ou un résultat réécrits après l'export arrêtent l'export.

### 6.10 Orchestrateur : registre des kits `docs/c7e/registre-kits.md`

Depuis 1.7.0, l'orchestrateur produit un kit dev (`orchestrateur-c7e`, D13 ; socle de l'acceptable, section 11), et son outil en tient les étapes dans ce registre, une ligne par étape, sur le modèle de la section 6.6.

| Ligne source | `type` | `ordre`, `niveau` | `nature` | `motif` | `sujet` | `decision` |
|---|---|---|---|---|---|---|
| `remis` | `observation` | `OC1`, `N1` | `remis` | `kit-dev` | `agent:orchestrateur-c7e` | — |
| `validé` | `decision` | `OC1`, `humain` | `validation` | `kit-dev` | `developpeur` | `retenue`, et le numéro de l'enveloppe de la remise |
| `appliqué`, `échec` | `observation` | `OC1`, `humain` | `applique`, `echec` | `kit-dev` | `developpeur` | — |
| `retour arrière` | `observation` | `OC1`, `humain` | `retour-arriere` | `kit-dev` | `developpeur` | — |

- `ancre` est le kit : `{ "nature": "kit", "ref": … }`, l'empreinte salée de l'empreinte de son patch ; elle relie les étapes d'un même kit.
- `source` : le format `orchestrateur.kits/1`, sans `source.journal`, le registre étant seul de son format dans une instance ; `source.numero`, le rang de la ligne.
- `date` : celle de la ligne, à minuit UTC, bornée par la ligne précédente comme partout.
- `cible` vaut `instance`, et aucune enveloppe de kit ne porte d'`invariant` : un kit refusé à sa confrontation n'est pas remis, et son refus passe par le registre des écarts (section 6.4).
- Un échec est une seule enveloppe, de nature `echec` : le retour arrière que la fabrication a fait y est compris.
- Ni le ticket, ni le chemin du kit, ni l'empreinte de son patch, ni le nom de qui valide ou déclare ne sortent en clair.
- Une étape s'exporte dès sa ligne commitée, et ne change plus ensuite. Une étape hors de son ordre, une validation sans remise, une application sans validation, un retour arrière sans application, rend la source fautive.

### 6.11 Invariants

- **SO4.INV-1** : une correspondance traduit un format source sans le modifier : il garde ses champs, sa version et son emplacement, et chaque enveloppe désigne sans ambiguïté l'enregistrement dont elle provient, par son format, son numéro et, pour un format qui tient plusieurs journaux dans une instance, son journal. Contrôle : test de l'export, qui compare les sources avant et après, sur une instance à deux journaux du même format.
- **SO4.INV-2** : la même entrée source, avec le même sel d'instance, donne la même enveloppe, octet pour octet. Contrôle : test de l'export rejoué deux fois sur les exemples du système.

## 7. Règles d'évolution du socle

- Le socle suit le contrat de version d'`EVOLUTION.md` à la racine du dépôt.
- Tant que sa dimension d'export est réservée, un système référence le socle dans son `manifest.json` (champ `references`) ; quand elle devient active, il l'épingle en plus (champ `shared`), et l'outil d'assemblage l'inclut dans sa transmission.
- La correspondance d'un nouveau format ou d'un nouveau système, ou une valeur ajoutée à une liste fermée, fait une version mineure. Un champ requis ajouté, une valeur retirée ou une règle de minimisation relâchée font une version majeure ; chaque système dépendant décide alors explicitement de monter.
- Une règle de minimisation ne se relâche jamais pour faciliter un export : elle ne peut que se renforcer.

## 8. Journal de révision

**1.0.0** (2026-11-24) : première version, jalon J1 du passage au troisième ordre (`EVOLUTION.md`, section 10). Dimensions SO1 à SO4 actives : enveloppe `socle-observation.enveloppe/1` au schéma fermé, ordres et niveaux, journal en ajout seul et chaîné, minimisation par sel d'instance et empreintes salées, correspondances avec le champ et le registre d'apprentissage du générateur, le registre des concepts et le registre des écarts de l'orchestrateur. Invariants SO1.INV-1 à SO4.INV-2. Référencé par `orchestrateur-c7e` 3.6.0 et `generateur-skill-ticket` 1.2.0, à des dimensions réservées : aucun système ne l'applique encore. Décisions ratifiées avant la rédaction : spécification non transmissible (R4) ; préfixe `SO`, enveloppe sans texte libre, référence sans inclusion tant que les dimensions sont réservées (P1 à P3).

**1.1.0** (2026-11-24) : jalon J1b, export du générateur activé. Lacune corrigée : un projet a un champ d'observation par ticket, numéroté à partir de 1 dans chacun ; le format et le numéro ne désignaient donc pas un enregistrement unique. Champ facultatif `source.journal`, empreinte salée de la clé du journal source, présent pour un format qui tient plusieurs journaux dans une instance ; SO4.INV-1 renforcé : l'enveloppe désigne sans ambiguïté l'enregistrement dont elle provient. Précisions : forme du sel dans les empreintes ; tête du journal, qui relève une dernière ligne réécrite ou supprimée, comme celle du champ du générateur ; date d'une enveloppe et fusion des journaux sources à l'export ; liste de numéros sans espace ; une preuve ne garde que sa nature et sa référence ; motif d'une ratification (`ratifie`, `non-ratifie`) ; ancre d'un retour sur une action ; journal d'une enveloppe du champ ; preuve d'une proposition et décision du registre d'apprentissage. Inclus par `generateur-skill-ticket` 1.3.0, dont la dimension D9 devient active ; référencé par `orchestrateur-c7e` 3.6.1, dont la dimension D12 reste réservée. Décision ratifiée avant la rédaction : `source.journal` facultatif, version mineure (Q1). Archive : `archives/SKILL-v1.0.0.md`.

**1.2.0** (2026-11-25) : jalon J3c du passage au troisième ordre (`EVOLUTION.md`, section 10), export des refus du binôme. Correspondance nouvelle, section 6.5 : la rubrique `acceptable` des livrables d'Agent2Dev (`agent2dev.livrable/1`) et des journaux de tests d'Agent2Test (`agent2test.journal-de-tests/1`) ; un refus devient une enveloppe `refus`, une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee` ; l'invariant cité sort préfixé, dont le préfixe `SA` du socle de l'acceptable ; aucune enveloppe ne porte l'objet refusé ni le motif d'une réponse. Le type `refus` est produit ; `decision.vise` désigne aussi le refus auquel une réponse répond ; valeur ajoutée au sujet, `testeur`. Dimension SO4 étendue au binôme ; invariants inchangés, leur section devenue 6.6. Précisions : la date d'un refus ou d'une réponse est celle de sa rubrique ; les systèmes qui incluent le socle, et depuis quelle version ses invariants y sont en vigueur. Inclus par `generateur-skill-ticket` 1.4.2, `orchestrateur-c7e` 3.8.2 et `observatoire` 1.2.0, dont l'outil d'export du binôme applique la correspondance. Décisions ratifiées avant la rédaction : plan du jalon J3c, X1 à X3 et X5. Archive : `archives/SKILL-v1.1.0.md`.

**1.3.0** (2026-11-25) : jalon J3e du passage au troisième ordre (`EVOLUTION.md`, section 10), export des kits du binôme. Correspondance nouvelle, section 6.6 : la rubrique `kits` des livrables d'Agent2Dev et des journaux de tests d'Agent2Test ; la remise, la validation, l'application ou son échec, et le retour arrière d'un kit font chacun une enveloppe, motif `kit-dev` ou `kit-test`, reliées par l'ancre de nature `kit`, valeur ajoutée à sa liste fermée ; la validation vise l'enveloppe de la remise, valeur `retenue` ; un échec, une seule enveloppe ; aucun invariant, `cible` `instance`. Invariants inchangés, leur section devenue 6.7. Décisions ratifiées avant la rédaction : plan du jalon J3e, Y1 à Y3.

**1.4.0** (2026-11-25) : jalon J4 réduit du passage au troisième ordre (`EVOLUTION.md`, section 10), les signaux du deuxième couplage. Champ facultatif `mesure`, `{ nom, valeur }` : une mesure que définit une correspondance, son nom en minuscules et tirets, sa valeur un entier positif ou nul, calculé à la source ; la date d'une enveloppe pouvant être avancée pour garder le journal dans l'ordre du temps, une durée ne se déduit pas des dates. Règle de minimisation des mesures ajoutée, et SO3.INV-1 précisé : une mesure entière est un nombre, comme un numéro ; elle ne porte ni texte, ni référence, ni nom, et son sujet reste un rôle ; rien de la minimisation ne se relâche. Correspondance nouvelle, section 6.7 : la rubrique `points` des livrables d'Agent2Dev ; la présentation d'un point de validation, une observation de nature `presente`, et sa décision, qui la vise, avec la valeur `retenue`, `amendee` ou `refusee` et le délai de décision en secondes, motif `point-` suivi du point ; aucun invariant, `cible` `instance`. Invariants en section 6.8. Décisions ratifiées avant la rédaction : plan du jalon J4 réduit, Z1 à Z5. Archive : `archives/SKILL-v1.3.0.md`.

**1.5.0** (2026-11-26) : jalon J5b du passage au troisième ordre (`EVOLUTION.md`, section 10), la révision dans l'instance. Correspondance nouvelle, section 6.8 : la rubrique `revisions` des livrables d'Agent2Dev et des journaux de tests d'Agent2Test ; l'examen d'une version qui relâche la constitution, une observation `OC2`, `N3`, du sujet nouveau `observateur-externe`, de nature son avis ; chaque publication, une observation `OC2`, `humain`, du référent, de nature son sens, avec la mesure `relachements` ; motif `revision-constitution`, ancre nouvelle de nature `constitution`, `source.journal` l'empreinte salée de `grand-livre` ; ni contenu, ni entrées relâchées, ni preuves, ni modèle, ni réponse ne sortent. Exemples de la section 3.2 complétés. Invariants en section 6.9 ; aucun ne change. Décisions ratifiées avant la rédaction : plan du jalon J5b, V1 à V4. Archive : `archives/SKILL-v1.4.0.md`.

**1.6.0** (2026-11-29) : jalon J4b du passage au troisième ordre (`EVOLUTION.md`, section 10), la boucle du deuxième couplage. Correspondance nouvelle, section 6.9 : les campagnes de mesure de l'orchestrateur, exportées une fois closes, d'un bloc ; une évaluation donne une observation `OC2` par indicateur défini, de nature la condition, motif `valeur-q` ou `valeur-r`, au niveau `humain` sous le sujet nouveau `evaluateur` pour une personne, au niveau `N3` sous `observateur-externe` pour un modèle, avec la mesure `milliemes` ; le verdict d'un indicateur, une observation `OC2`, `N2`, de l'orchestrateur, de nature `observe`, `non-observe`, `contraire` ou `indecidable`, avec la mesure `paires-evaluees` et la `cible` `specification` ; `systeme` à la version de la méthode évaluée, ancre nouvelle de nature `campagne`, `source.journal` l'empreinte salée du nom de la campagne ; ni clé de ticket, ni paire, ni nom ou modèle d'évaluateur ne sortent. Exemples de la section 3.2 complétés. Invariants en section 6.10 ; aucun ne change. Décisions ratifiées avant la rédaction : plan du jalon J4b, B1 à B4. Archive : `archives/SKILL-v1.5.0.md`.

**1.7.0** (2026-11-29) : jalon J3f, l'acceptable de l'orchestrateur, première moitié de « l'acceptable partout ». Correspondance 6.4 étendue : le registre des écarts tient aussi les refus de la garde de l'orchestrateur, de décision `refus`, et les réponses d'un humain ; un refus devient une enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde ; une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee`, au sujet `referent` ; l'invariant cité sort préfixé, `cible` `specification`, et une règle du projet reste dans l'instance. Correspondance nouvelle, section 6.10 : le registre des kits de l'orchestrateur, `docs/c7e/registre-kits.md`, format `orchestrateur.kits/1` ; la remise, la validation, l'application ou son échec, et le retour arrière de son kit dev font chacun une enveloppe, motif `kit-dev`, reliées par l'ancre de nature `kit`. Aucune valeur ajoutée aux listes fermées. Invariants inchangés, leur section devenue 6.11. Décisions ratifiées avant la rédaction : plan du jalon J3f, G1 à G4. Archive : `archives/SKILL-v1.6.0.md`.

**1.8.0** (2026-11-30) : jalon J3g, l'acceptable du générateur, seconde moitié de « l'acceptable partout ». Correspondance 6.1 étendue : le champ d'observation d'un arbre de skills de ticket tient les refus de sa garde, les réponses du développeur et les étapes des kits dev et démo de son skill racine ; un refus devient une enveloppe `refus`, de nature sa garde, motif `refus-` suivi de la garde, l'invariant cité préfixé et `cible` `specification`, une règle du projet restant dans l'instance ; une dérogation une enveloppe `derogation`, un faux refus une décision, qui visent l'enveloppe du refus, avec les valeurs `amendee` et `refusee`, au sujet `developpeur` ; une étape de kit, motif `kit-dev` ou `kit-demo`, une enveloppe comme en section 6.10, reliée aux autres par l'ancre de nature `kit`. L'objet refusé, le nom, le motif, le chemin d'un kit et l'empreinte de son patch ne sortent pas. Aucune valeur ajoutée aux listes fermées. Invariants inchangés. Décisions ratifiées avant la rédaction : plan du jalon J3g, H1 à H7. Archive : `archives/SKILL-v1.7.0.md`.
<<<FIN socle-observation/SKILL.md>>>

<<<FICHIER modules/depot-tickets/SKILL.md>>>
---
name: depot-tickets
description: Dépôt de tickets de l'observatoire, dimension D15 (depuis 1.16.0, seul le dépôt de tickets d'une application, que tient l'orchestrateur C7E, sa dimension D14, s'inscrit à l'observatoire, et l'export du binôme n'écrit que dans lui, après la garde de l'orchestrateur, outils/depots.mjs ; un dépôt de l'application ne reçoit que le livrable de chaque ticket). À lire pour inscrire une instance, exporter les refus du binôme, et quand la garde du dépôt de tickets arrête l'un ou l'autre.
dimensions: [D15]
status: active
---

# Module `depot-tickets` (D15)

La règle du développeur, « Il ne doit pas y avoir d'ajout au dépôt du client », le dépôt du client étant celui qui fait l'objet de tickets, est tenue par l'orchestrateur C7E, sa dimension D14 : chaque application a un dépôt de tickets, un dépôt Git du poste, sans dépôt distant, à côté de ses dépôts, le back et le front, qu'il nomme dans `docs/c7e/depots.json`. Tout ce qu'écrivent les systèmes y va ; les dépôts de l'application ne reçoivent que le livrable. J2c l'a fait reprendre par chaque skill qui écrit ; l'observatoire la reprend pour ses deux outils qui touchent aux projets.

## 1. L'export du binôme (D15.INV-1)

`export-binome.mjs exporter` écrit les journaux d'Agent2Dev et d'Agent2Test, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, et tire au besoin le sel de l'instance, dans le répertoire Git commun du projet (module `export-binome`). Depuis 1.16.0, le projet est le dépôt de tickets : l'export le vérifie d'abord, par la garde de l'orchestrateur, `outils/depots.mjs`, et sa fonction `verifierDepotDeTickets`, que l'observatoire importe du clone, d'où il se lance toujours. Sur un écart, il s'arrête sans rien écrire, ni journal, ni sel :

- hors de Git ;
- un dépôt distant ;
- `docs/c7e/depots.json` absent ou mal formé : c'est le cas d'un dépôt de l'application ;
- un dépôt de l'application introuvable, hors de Git, ou qui suit ou porte un fichier des systèmes.

Il dit chaque écart, « dépôt de tickets non conforme : <écart> », puis « rien n'est exporté (observatoire:D15.INV-1) ». `verifier` et `etat`, qui ne font que lire, ne passent pas la garde.

## 2. L'inscription (D15.INV-2)

`inscrire --projet <dossier>` et son essai, `--essai`, n'acceptent que le dépôt de tickets conforme d'une application, vérifié par la même garde, avant ses journaux. Un dépôt de l'application est refusé, même s'il porte encore les journaux d'une installation d'avant le dépôt de tickets : la reprise de l'orchestrateur, `depot-tickets.mjs reprendre`, les recopie au dépôt de tickets, qu'on inscrit à sa place. Rien n'est écrit, pas même le magasin.

## 3. Limites

- Un projet inscrit avant 1.16.0 reste inscrit : le relevé ne fait que lire ses journaux. S'il n'est pas un dépôt de tickets, le développeur reprend son installation et inscrit le dépôt de tickets, une nouvelle instance si son sel change.
- L'observatoire ne lit des dépôts de l'application que ce que la garde de l'orchestrateur en vérifie : jamais leur contenu.

## 4. Recette

| Invariant | Tests |
|---|---|
| D15.INV-1 | `tests/export-binome.test.mjs` : « D15.INV-1 : hors d'un dépôt de tickets conforme, l'export du binôme s'arrête sans rien écrire, ni journal ni sel » ; « D7 : l'export écrit un journal par système, en ajout seul et chaîné, sous le sel de l'instance » |
| D15.INV-2 | `tests/observatoire.test.mjs` : « D15.INV-2 : l'observatoire n'inscrit que le dépôt de tickets d'une application : inscrire et son essai refusent un dépôt de l'application, même porteur de journaux, et un dépôt de tickets non conforme, sans rien écrire au magasin » ; « D1 : inscrire --essai dit ce que l'observatoire lirait d'un projet, ses journaux, leurs enveloppes et leurs systèmes, et si l'instance est inscrite, sans rien écrire » |

Critère P21 : les deux tests D15 ci-dessus.
<<<FIN modules/depot-tickets/SKILL.md>>>

<<<FICHIER modules/export-binome/SKILL.md>>>
---
name: export-binome
description: Export des refus, des kits, des points de validation et des révisions de la constitution du binôme Agent2Dev et Agent2Test vers le socle d'observation (outil export-binome.mjs, lancé depuis le clone ; rubriques acceptable, kits, points et revisions d'un livrable ou d'un journal de tests traduites selon les correspondances du socle, une enveloppe par refus, par réponse, par étape d'un kit, par présentation d'un point et par décision, avec son délai, par examen et par publication d'une constitution, datée par la rubrique ; une révision que portent plusieurs sources, une seule fois ; un journal par système dans le dépôt de tickets de l'application, chaîné, sous le sel de l'instance ; rubrique réécrite refusée ; rien dans le magasin). À lire pour exporter les refus d'une demande ou d'une campagne.
dimensions: [D7]
status: active
---

# Module `export-binome` (D7)

Agent2Dev et Agent2Test se construisent hors du dépôt, qui tient leurs spécifications et leurs formats, pas leur code : sans outil de référence, leurs refus, leurs kits, leurs décisions et les révisions de leurs constitutions ne sortiraient pas de leurs instances. L'observatoire porte cet outil. Il agit à la source, pour le binôme, comme l'export du générateur ou de l'orchestrateur pour le leur, et reste à part du magasin. Cette dimension régule, au premier ordre, ce qui sort d'une instance pour le binôme : rien que des enveloppes minimisées.

## 1. Commandes

Depuis le clone, avec Node 20 ou plus récent :

```text
node specs/observatoire/outils/export-binome.mjs exporter --projet <tickets> <fichier>...
node specs/observatoire/outils/export-binome.mjs verifier --projet <tickets>
node specs/observatoire/outils/export-binome.mjs etat --projet <tickets> [--json]
```

- `<tickets>` : le projet, le dépôt de tickets de l'application, depuis 1.16.0 ; sans `--projet`, le dossier courant. `exporter` le vérifie d'abord, et s'arrête sans rien écrire hors d'un dépôt de tickets conforme (module `depot-tickets`, D15.INV-1).
- `<fichier>` : le livrable d'une demande d'Agent2Dev, `<sortie>/<CLÉ>/livrable.json`, ou le journal de tests d'une campagne d'Agent2Test, `rapports/<campagne>/journal-de-tests.json` dans le projet Agent2Test ; son format dit son système.
- L'IA de l'observatoire ne lance pas l'outil : elle en donne la commande au développeur.

## 2. Traduction

- Chaque refus de la rubrique `acceptable`, et chaque réponse à un refus, devient une enveloppe, selon la correspondance du socle d'observation, section 6.5 : `refus` pour un refus, `derogation` pour une dérogation, `decision` de valeur `refusee` pour un faux refus ; une réponse vise l'enveloppe de son refus, avec la valeur `amendee` pour une dérogation (D7.INV-1).
- L'enveloppe porte le nom et la version du système qui a produit l'enregistrement, lus dans la source, et sa date, lue dans la rubrique : l'outil n'y met rien de lui.
- La règle citée en premier, celle du noyau quand le refus en cite une, devient l'invariant, préfixé par la spécification qui la définit : `socle-acceptable:SA2.INV-1`, `agent2dev:D1.INV-5`.
- Chaque étape d'un kit de la rubrique `kits` devient une enveloppe, selon la correspondance du socle d'observation, section 6.6 : la remise, une observation de nature `remis`, au nom du système ; la validation, une décision de nature `validation` et de valeur `retenue`, qui vise l'enveloppe de la remise ; l'application, une observation de nature `applique` ou `echec` ; le retour arrière, une observation de nature `retour-arriere`. Le motif est `kit-dev` ou `kit-test`, l'ancre le kit, par l'empreinte salée de l'empreinte de son patch ; ni invariant, ni cible de spécification (D7.INV-1).
- Un échec, déclaré avec son retour arrière, ne remplit que l'application : il fait une seule enveloppe. Un kit ne s'applique qu'après sa validation, et seul un kit appliqué se défait ensuite : une rubrique qui dit autre chose est refusée, comme une étape antérieure à la précédente, par son numéro ou par sa date, un environnement qui n'est pas celui du système, `dev` pour Agent2Dev et `test` pour Agent2Test, ou un rôle hors de ceux qui valident ou déclarent : `developpeur` pour Agent2Dev, `testeur` ou `developpeur` pour Agent2Test.
- Pour Agent2Dev, chaque présentation d'un point de validation de la rubrique `points` devient une enveloppe, et sa décision une autre, selon la correspondance du socle d'observation, section 6.7 : la présentation, une observation de nature `presente`, au nom du système ; la décision, une décision qui vise l'enveloppe de la présentation, de nature la valeur prise au point, et de valeur `retenue`, `amendee` ou `refusee`, avec le délai de décision en secondes dans son champ `mesure`, `delai-decision`, calculé sur les dates de la rubrique. Le motif est `point-` suivi du point, l'ancre la demande ; ni invariant, ni cible de spécification (D7.INV-1).
- Un point hors de V0 à V5, une valeur hors de la liste du point, un rôle autre que `developpeur`, ou une décision antérieure à sa présentation, par son numéro ou par sa date, sont refusés. Agent2Test n'a pas de rubrique `points` dans le socle : la sienne, s'il en avait une, ne serait pas lue.
- Chaque entrée de la rubrique `revisions`, d'Agent2Dev ou d'Agent2Test, devient une enveloppe, selon la correspondance du socle d'observation, section 6.8 : l'examen d'une constitution, une observation de l'observateur extérieur, sujet `observateur-externe`, au niveau `N3`, de nature son avis ; sa publication, une observation du référent, au niveau `humain`, de nature son sens, avec ses relâchements comptés dans sa mesure, `relachements`. Le motif est `revision-constitution`, l'ancre la constitution, par l'empreinte salée de son empreinte ; ni invariant, ni cible de spécification (D7.INV-1).
- Une entrée se numérote au grand livre de l'instance, non au journal : sa source est le grand livre, par sa référence salée, et son numéro au grand livre. Les révisions d'une source, dans l'ordre de la rubrique, croissent par leur numéro et par leur date ; un examen précède, de la même empreinte, la publication en relâchement qu'il a permise, et un relâchement suit son examen ; un sens, un avis ou un type hors de leur liste, ou des relâchements comptés pour un autre sens, sont refusés. La clé `grand-livre` est réservée : une demande ou une campagne de ce nom est refusée.
- Les refus, les réponses, les étapes des kits et les points d'une même source s'exportent ensemble, dans l'ordre de leur numéro, chacun celui de sa ligne de journal, qu'aucun n'en partage ; ses révisions, à part, dans leur ordre.
- Les fichiers désignés ne sont que lus. Une source sans rubrique, qu'aucun refus, aucun kit ni aucune révision n'a touchée, n'exporte rien.

## 3. Journaux et sel

- Un journal par système, dans le projet, le dépôt de tickets de l'application : `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl`, chacun avec sa tête, en ajout seul, chaque ligne chaînée à la précédente (D7.INV-2). Les refus d'Agent2Test relèvent de l'instance de l'application testée, non du projet Agent2Test.
- Le sel est celui de l'instance, que partagent les systèmes du projet, dans `<git-common-dir>/agent2prompt/sel`. L'outil le tire, en mode 0600, quand aucun journal d'enveloppes n'existe encore dans le projet ; s'il en existe un, il refuse de tirer un nouveau sel, qui changerait l'identité de l'instance, et un sel étranger à l'un des journaux arrête l'export.
- Un enregistrement déjà exporté ne l'est pas deux fois. Une réponse qui paraît dans la rubrique après l'export de son refus s'ajoute, et vise l'enveloppe de son refus ; une étape d'un kit qui paraît après l'export des précédentes s'ajoute, et une validation vise l'enveloppe de sa remise ; une décision qui paraît après l'export de sa présentation s'ajoute, et la vise, sa date avancée au besoin, son délai jamais. Une révision que portent plusieurs sources, livrables de demandes différentes ou journaux de tests de campagnes différentes, ne s'exporte qu'une fois : la première source, par sa clé, la donne, et toutes doivent la dire de même.
- Les sources d'un système se fusionnent par date, chacune dans l'ordre de ses numéros ; à date égale, la clé de demande ou de campagne qui vient la première passe d'abord. Une date antérieure à la dernière ligne prend la date de celle-ci.
- Tout ou rien : un journal altéré, une source illisible ou mal formée, deux sources de même demande ou de même campagne, une rubrique qui change ou retire un enregistrement exporté, deux sources qui disent autrement une même révision, un sel absent alors qu'un journal existe, une enveloppe mal formée arrêtent l'export, et rien n'est écrit.

## 4. Ce qui ne sort pas

L'objet refusé, le motif d'une réponse, le commentaire d'un échec ou d'une décision, son canal, le scénario d'un kit, le nom de qui a répondu, déclaré ou décidé, la version d'une constitution, son examen, sa réponse et ses preuves restent dans l'instance ; la demande, la campagne, l'empreinte du patch d'un kit et celle d'une constitution, et le grand livre ne sortent que par leur empreinte salée, la règle préfixée par la spécification qui la définit, le rôle par son nom dans le socle : `developpeur`, `referent`, `testeur` ou `observateur-externe` (D7.INV-3). L'outil n'écrit rien dans le magasin de l'observatoire, et ne lit, outre les fichiers désignés, que le sel et les journaux d'enveloppes du projet ; le sel ne s'affiche jamais.

## 5. Recette

| Invariant | Tests |
|---|---|
| D7.INV-1 | `tests/export-binome.test.mjs` : « D7 : la rubrique acceptable d'un livrable et d'un journal de tests devient des enveloppes conformes au socle, datées par la rubrique, au nom et à la version du système, sans rien modifier des sources » ; « D7 : la rubrique revisions du binôme devient des enveloppes : l'examen, de l'observateur extérieur, puis la publication, du référent, avec ses relâchements comptés, reliés par l'ancre de la constitution ; une fois chacune, quelles que soient les sources ; rien en clair » ; « D7 : la rubrique points d'Agent2Dev devient des enveloppes : la présentation, puis sa décision, qui la vise avec sa valeur et porte le délai de décision calculé à la source, juste même quand la date est avancée ; rien en clair » ; « D7 : la rubrique kits devient des enveloppes : remise, validation qui vise la remise, application ou échec, retour arrière, reliées par l'ancre du kit ; un échec, une seule enveloppe ; refus et étapes d'une même source dans l'ordre de leur numéro » ; « D7 : l'export écrit un journal par système, en ajout seul et chaîné, sous le sel de l'instance ; une réponse venue plus tard s'ajoute et vise son refus ; une rubrique réécrite, un journal altéré ou un sel étranger arrêtent l'export sans rien écrire » |
| D7.INV-2 | `tests/export-binome.test.mjs` : « D7 : la rubrique revisions du binôme devient des enveloppes : l'examen, de l'observateur extérieur, puis la publication, du référent, avec ses relâchements comptés, reliés par l'ancre de la constitution ; une fois chacune, quelles que soient les sources ; rien en clair » ; « D7 : la rubrique kits devient des enveloppes : remise, validation qui vise la remise, application ou échec, retour arrière, reliées par l'ancre du kit ; un échec, une seule enveloppe ; refus et étapes d'une même source dans l'ordre de leur numéro » ; « D7 : l'export écrit un journal par système, en ajout seul et chaîné, sous le sel de l'instance ; une réponse venue plus tard s'ajoute et vise son refus ; une rubrique réécrite, un journal altéré ou un sel étranger arrêtent l'export sans rien écrire » ; « D7 : aucune enveloppe ne porte l'objet refusé, le motif d'une réponse, la clé d'une demande ni le nom d'une personne ; l'outil n'écrit rien dans le magasin de l'observatoire, et le sel ne s'affiche pas » |
| D7.INV-3 | `tests/export-binome.test.mjs` : « D7 : la rubrique revisions du binôme devient des enveloppes : l'examen, de l'observateur extérieur, puis la publication, du référent, avec ses relâchements comptés, reliés par l'ancre de la constitution ; une fois chacune, quelles que soient les sources ; rien en clair » ; « D7 : la rubrique points d'Agent2Dev devient des enveloppes : la présentation, puis sa décision, qui la vise avec sa valeur et porte le délai de décision calculé à la source, juste même quand la date est avancée ; rien en clair » ; « D7 : aucune enveloppe ne porte l'objet refusé, le motif d'une réponse, la clé d'une demande ni le nom d'une personne ; l'outil n'écrit rien dans le magasin de l'observatoire, et le sel ne s'affiche pas » ; « D7 : la rubrique acceptable d'un livrable et d'un journal de tests devient des enveloppes conformes au socle, datées par la rubrique, au nom et à la version du système, sans rien modifier des sources » |
<<<FIN modules/export-binome/SKILL.md>>>

<<<FICHIER modules/releve/SKILL.md>>>
---
name: releve
description: Inscription des projets et relevé de leurs journaux d'enveloppes dans le magasin local de l'observatoire (vérification selon le socle d'observation, miroirs en ajout seul, refus d'un journal altéré ou réécrit, enveloppes d'un système ou d'une version inconnus écartées ; l'essai d'une inscription, sans rien écrire). À lire pour essayer et inscrire un projet, relever ses journaux ou comprendre un refus.
dimensions: [D1]
status: active
---

# Module `releve` (D1)

L'observatoire ne lit des instances que leurs journaux d'enveloppes, et seulement vérifiés : ce qui n'est pas sûr n'entre dans aucune confrontation. Cette dimension régule, au premier ordre, ce qui entre dans le magasin.

## 1. Le magasin

- Il est dans le répertoire Git commun du clone d'Agent2Prompt, `<git-common-dir>/agent2prompt/observatoire/`, que partagent les worktrees du clone : hors de tout arbre de travail, il n'est jamais versionné, publié ni exporté (D1.INV-1). Hors d'un dépôt Git, l'observatoire n'a pas de magasin, et le dit.
- Il ne garde que deux choses : `projets.json`, au format `observatoire.projets/1`, les chemins des projets inscrits et l'empreinte de leur instance ; et, sous `instances/<instance>/`, le miroir de chaque journal, sous le nom du journal, avec sa tête : `observations.jsonl` pour le générateur, `observations-orchestrateur-c7e.jsonl` pour l'orchestrateur, `observations-agent2dev.jsonl` et `observations-agent2test.jsonl` pour le binôme. Ni le champ, ni les registres, ni le sel d'une instance n'y entrent.
- Il se reconstruit depuis les journaux, versionnés dans les projets : un nouveau clone n'a qu'à réinscrire ses projets.

## 2. Inscrire

- `inscrire --projet <dossier>` : le projet doit avoir au moins un journal d'enveloppes, un par système qui exporte, `docs/c7e/observations.jsonl` pour le générateur, `docs/c7e/observations-orchestrateur-c7e.jsonl` pour l'orchestrateur, `docs/c7e/observations-agent2dev.jsonl` et `docs/c7e/observations-agent2test.jsonl` pour le binôme, que son export écrit (module `export-binome`), chacun vérifié ; son instance est l'empreinte que portent leurs enveloppes, la même pour tous, puisque les systèmes d'un projet exportent sous le même sel. Un journal altéré, ou des journaux d'instances différentes, empêchent l'inscription.
- Un projet copié, ou un worktree du projet, porte la même instance : il compte pour une seule instance.
- Une instance qui change pour un même chemin, parce qu'un nouveau sel a commencé un nouveau journal, est refusée : c'est une autre instance, à inscrire depuis un autre dossier.
- `inscrire --essai --projet <dossier>` fait les mêmes contrôles et dit ce qui serait lu : chaque journal présent, son nombre d'enveloppes, les systèmes qui y exportent avec leur dernière version, l'instance, et si elle est déjà inscrite. Il n'inscrit rien et n'écrit rien, pas même le magasin, et refuse ce que refuserait l'inscription (D1.INV-4). C'est le premier pas pour un projet réel, avant de l'inscrire (mode d'emploi, section 3.1).

## 3. Relever

- Chaque journal d'un projet inscrit est vérifié selon le socle épinglé : schéma fermé, ordres et niveaux, chaîne d'empreintes, numéros, dates, tête (`socle-observation:SO1.INV-1`, `socle-observation:SO2.INV-1`). Une référence en clair n'est admise que pour un concept du registre de départ de l'orchestrateur, sous sa forme `C_<DOMAINE>_<NNN>` ; un invariant se préfixe par sa spécification, et son identifiant commence par `D`, `SC`, `SO` ou, pour une règle du socle de l'acceptable, `SA`.
- Son miroir doit en être le début, ligne pour ligne : les lignes nouvelles s'y ajoutent, et le miroir ne fait que s'allonger (D1.INV-2).
- Un journal altéré, ou réécrit depuis le dernier relevé, même avec une chaîne cohérente, est refusé : son miroir reste tel quel, et l'observatoire le signale. Un magasin altéré arrête tout relevé.
- Un projet introuvable garde son miroir, avec un avertissement : l'instance reste dans les confrontations, telle qu'elle a été relevée.
- `etat`, `confronter`, `proposer` et `suivre` relèvent d'abord ; `verifier` contrôle le magasin et les propositions du dépôt.

## 4. Systèmes et versions connus

Le dépôt publie, pour chaque spécification, sa version courante et ses versions précédentes, dans son `manifest.json`. Une enveloppe d'un système que le dépôt ne connaît pas, ou d'une version qu'il n'a pas publiée, reste dans son miroir, mais n'entre dans aucune confrontation ; `etat` la compte et la signale (D1.INV-3).

## 5. Recette

| Invariant | Tests |
|---|---|
| D1.INV-1 | `tests/observatoire.test.mjs` : « D1 : le magasin est dans le répertoire Git commun du clone, partagé par ses worktrees, hors de l'arbre de travail : jamais versionné ni publié » ; « D1 : les journaux de chaque système d'une instance se relèvent, chacun dans son miroir ; une instance aux journaux de sels différents n'est pas inscrite » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D1.INV-2 | `tests/observatoire.test.mjs` : « D1 : un journal ne se relève que vérifié : un journal altéré ou réécrit depuis le dernier relevé est refusé, et son miroir ne fait que s'allonger » ; « D1 : les journaux de chaque système d'une instance se relèvent, chacun dans son miroir ; une instance aux journaux de sels différents n'est pas inscrite » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D1.INV-3 | `tests/observatoire.test.mjs` : « D1 : une enveloppe d'un système ou d'une version inconnus du dépôt est écartée de toute confrontation et signalée » ; « D3 : chaque instance est comparée aux versions publiées des systèmes qu'elle exporte : à jour, en retard, ou inconnue » |
| D1.INV-4 | `tests/observatoire.test.mjs` : « D1 : inscrire --essai dit ce que l'observatoire lirait d'un projet, ses journaux, leurs enveloppes et leurs systèmes, et si l'instance est inscrite, sans rien écrire » |
<<<FIN modules/releve/SKILL.md>>>

<<<FICHIER modules/confrontation/SKILL.md>>>
---
name: confrontation
description: Confrontation des instances entre elles (signaux, motifs génériques écartés, récurrence d'un même motif à la même profondeur dans au moins deux instances, retour d'une proposition retenue qui vise une spécification, dès une instance). À lire pour comprendre ce que l'observatoire tient pour un candidat à proposer.
dimensions: [D2]
status: active
---

# Module `confrontation` (D2)

Aucun système ne se juge seul (`EVOLUTION.md`, section 10.3) : ce qu'une instance relève prend un autre poids quand une autre instance le relève aussi, et ce qu'une instance a décidé pour la spécification doit pouvoir remonter jusqu'au dépôt. La confrontation tire des enveloppes de toutes les instances deux sortes de candidats, pour un même système ; la confrontation entre systèmes, par les invariants du dépôt, en ajoute une troisième (module `systemes`), et celle de l'acceptable, par les règles que citent les refus, une quatrième (module `acceptable`).

## 1. Signaux

Une enveloppe est un signal quand elle dit un écart, une correction, une proposition ou une observation d'apprentissage : son type n'est pas `decision`, sa nature n'est pas un verdict neutre (`conforme`, `fondee`, `infondee`, `bilan`), son motif n'est pas générique, et elle porte une profondeur. Les motifs génériques sont ceux que les correspondances du socle donnent faute de motif propre : `conforme`, `ecart`, `correction`, `choix`, `proposition`, `ratifie`, `non-ratifie`, `fondee`, `infondee`, `veille`, `bilan`, `ecart-invariant-projet`. Ils se répètent partout, et ne disent rien d'une instance à l'autre.

## 2. Récurrence

Une récurrence est un même motif, à la même profondeur, pour un même système, relevé par des signaux d'au moins deux instances distinctes (D2.INV-1). Les instances se comptent par leur empreinte, non par leurs projets : un projet copié ne fait pas une deuxième instance. Un motif relevé dans une seule instance reste à celle-ci, où son propre apprentissage le traite.

## 3. Retour

Un retour est une proposition d'une instance, de type `proposition` et de cible `specification`, qu'une décision humaine de la même instance a retenue ou amendée (D2.INV-2) : pour le générateur, une proposition du registre d'apprentissage qui vise ses consignes, décidée par son développeur. Il remonte dès une instance : c'est le canal qui manquait au retour de l'instance vers le dépôt. Une proposition refusée par l'instance, ou dont la cible est l'instance, ne remonte pas. La décision vise une enveloppe du journal de son propre système : chaque système tient son journal, où les numéros recommencent à 1, et la décision d'un système ne retient jamais la proposition d'un autre.

## 4. Candidats

Un candidat est identifié par son système, son motif et sa profondeur : un retour et une récurrence de même clé font un seul candidat, de sorte `retour`. Il porte les versions du système qu'il a vues, le nombre d'instances, le nombre d'enveloppes et leurs références tronquées, les huit premiers caractères de l'instance et le numéro de l'enveloppe : de quoi retrouver les enveloppes dans le magasin, et rien de plus. `confronter` les liste, avant les candidats par invariant du module `systemes` ; `proposer` les écrit. Les enveloppes de l'orchestrateur ne portent pas de profondeur : elles ne font ni retour ni récurrence, et ne se confrontent que par les invariants que citent ses écarts. Celles du binôme non plus : un refus, une dérogation ou un faux refus se confrontent par la règle qu'ils citent (module `acceptable`).

## 5. Recette

| Invariant | Tests |
|---|---|
| D2.INV-1 | `tests/observatoire.test.mjs` : « D2 : une récurrence compte des instances distinctes : un même motif, à la même profondeur, pour un même système, dans au moins deux instances » ; « D1 : une enveloppe d'un système ou d'une version inconnus du dépôt est écartée de toute confrontation et signalée » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D2.INV-2 | `tests/observatoire.test.mjs` : « D2 : un retour remonte dès une instance : une proposition qui vise la spécification, retenue par le développeur de l'instance » ; « D2 : une récurrence compte des instances distinctes : un même motif, à la même profondeur, pour un même système, dans au moins deux instances » ; « D2 : une décision vise une enveloppe du journal de son propre système : la décision d'un système ne retient pas la proposition d'un autre » |
<<<FIN modules/confrontation/SKILL.md>>>

<<<FICHIER modules/systemes/SKILL.md>>>
---
name: systemes
description: Confrontation entre systèmes (un même invariant du dépôt, cité par des écarts ou des dérogations de deux systèmes ou de deux instances, proposé à la spécification qui le définit ; un même écart compté une fois, désigné par son instance et son ticket ; une réponse à un refus n'est pas un écart ; références qui nomment le système de chaque enveloppe). À lire pour comprendre ce que l'observatoire confronte d'un système à l'autre.
dimensions: [D6]
status: active
---

# Module `systemes` (D6)

Deux systèmes ne parlent pas la même langue : le générateur de skills de ticket relève ses motifs dans le champ de ses arbres, l'orchestrateur C7E dans ses registres, et un motif de l'un n'a pas d'équivalent chez l'autre. Mais leurs écarts citent les mêmes invariants : un désaccord entre nœuds du générateur porte l'invariant `orchestrateur-c7e:D6.INV-3`, et une ligne du registre des écarts de l'orchestrateur porte l'invariant qu'elle concerne, quand le dépôt le définit. C'est par eux que l'observatoire confronte les systèmes : ce qui fait de lui un milieu entre systèmes, et non seulement entre instances d'un même système (`EVOLUTION.md`, section 10.3).

## 1. Écarts

- Une enveloppe compte quand elle est un écart ou une dérogation, de type `ecart` ou `derogation`, et qu'elle porte un invariant que le dépôt définit : un invariant `**Dn.INV-k**`, `**SCn.INV-k**`, `**SOn.INV-k**` ou `**SAn.INV-k**` du point d'entrée d'une de ses spécifications, préfixé par le nom de celle-ci, d'un système ou d'une version que le dépôt connaît (module `releve`). Un invariant que le dépôt ne définit pas, venu d'un système plus récent que le clone, ne fait pas de candidat (D6.INV-1). Une réponse à un refus, dérogation ou faux refus du binôme, qui vise l'enveloppe de son refus, n'est pas un écart : les refus et leurs réponses se confrontent par la règle qu'ils citent (module `acceptable`).
- Un écart se désigne par son instance et son ticket : l'ancre de l'enveloppe quand c'est un ticket, comme pour une ligne du registre des écarts de l'orchestrateur ; sinon son journal source, qui pour le champ d'observation du générateur est le ticket, par l'empreinte salée de sa clé. Les deux systèmes d'une instance partagent son sel : le même ticket a la même empreinte dans leurs deux journaux.
- Le même écart peut donc venir de deux systèmes : le générateur le constate dans le champ, l'orchestrateur exporte la ligne où le développeur l'a décidé. Il ne compte qu'une fois. Une enveloppe sans ticket désigne son propre écart, par sa source.

## 2. Candidat par invariant

Un invariant fait un candidat, de sorte `invariant`, quand ses écarts distincts sont au moins deux et viennent de deux instances, ou de deux systèmes (D6.INV-1). Un système seul, dans une seule instance, n'en fait pas, même sur plusieurs tickets : c'est l'affaire de son propre registre.

Le candidat va à la spécification qui définit l'invariant, celle de son préfixe, à sa version courante dans le dépôt : c'est sa règle qui est en cause, quel que soit le système qui l'a vue manquer (D6.INV-2). Il porte :

- `systeme` : la spécification qui définit l'invariant ; `versions` : sa version courante ;
- `motif` : `ecart-` suivi de l'invariant, en minuscules et tirets (`ecart-orchestrateur-c7e-d6-inv-3`) ; aucune profondeur ;
- `invariant` et `systemes` : l'invariant, et les systèmes dont les écarts le citent ;
- le nombre d'instances, d'écarts distincts et d'enveloppes ;
- les références tronquées de ses enveloppes, `<8 caractères de l'instance>:<système>:<numéro>` : chaque système tient son journal, où les numéros recommencent à 1, et le système dit dans quel miroir chercher.

`confronter` liste ces candidats après les retours et les récurrences ; `proposer` les écrit comme les autres (module `propositions`). Un candidat par invariant ne se confond avec aucun retour ni aucune récurrence, même de même système et de même motif.

## 3. Effet

L'effet d'une proposition par invariant ratifiée se mesure comme celui des autres (module `suivi`), sur les enveloppes de la spécification qui définit l'invariant, quand elle exporte : le motif y est celui des écarts et des dérogations qui citent l'invariant. Une spécification qui n'exporte pas, comme un référentiel de la pile, laisse l'effet indécidable : il faut alors lire les écarts des systèmes qui l'appliquent.

## 4. Recette

| Invariant | Tests |
|---|---|
| D6.INV-1 | `tests/observatoire.test.mjs` : « D6 : un même invariant du dépôt, relevé par des écarts distincts de deux systèmes, ou dans deux instances, est un candidat ; un même écart ne compte qu'une fois » ; « D1 : les journaux de chaque système d'une instance se relèvent, chacun dans son miroir ; une instance aux journaux de sels différents n'est pas inscrite » ; « D8 : les refus se confrontent par règle : refus, dérogations et faux refus comptés par système et par instance ; aucun ne fait de retour, de récurrence ni de candidat par invariant » |
| D6.INV-2 | `tests/observatoire.test.mjs` : « D6 : un candidat par invariant se propose à la spécification qui le définit, avec les systèmes qui l'ont relevé, et ses références nomment le système de chaque enveloppe » ; « D6 : un même invariant du dépôt, relevé par des écarts distincts de deux systèmes, ou dans deux instances, est un candidat ; un même écart ne compte qu'une fois » |
<<<FIN modules/systemes/SKILL.md>>>

<<<FICHIER modules/acceptable/SKILL.md>>>
---
name: acceptable
description: Confrontation de l'acceptable (refus, dérogations et faux refus du binôme, depuis 1.8.1 de l'orchestrateur et depuis 1.9.0 du générateur, comptés par règle, par système et par instance ; règle déclarée infondée par des faux refus dans au moins deux instances proposée, trop large, à la spécification qui la définit ; aucun refus ne fait de retour, de récurrence ni de candidat par invariant). À lire pour comprendre ce que l'observatoire tire des refus.
dimensions: [D8]
status: active
---

# Module `acceptable` (D8)

Le troisième couplage du troisième ordre lie les systèmes à leurs valeurs (`EVOLUTION.md`, section 10) : ce que chacun refuse vient du noyau du socle de l'acceptable, commun, et de sa constitution, propre, et chaque refus cite sa règle. Une règle trop large refuse ce qu'elle ne visait pas : celui qui la subit le déclare par un faux refus, mais seulement dans son instance, où l'action reste refusée. L'observatoire ferme cette boucle : il confronte les refus d'une instance à l'autre, par la règle qu'ils citent, et fait remonter jusqu'à la spécification qui la définit une règle que plusieurs instances déclarent infondée.

## 1. Enveloppes de l'acceptable

- Un refus est une enveloppe de type `refus`. Une réponse à un refus vise l'enveloppe de son refus (`decision.vise`) : une dérogation, de type `derogation`, ou un faux refus, de type `decision` et de valeur `refusee` (socle d'observation, section 6.5). Depuis 1.8.1, l'orchestrateur exporte de même les refus de sa garde et leurs réponses (section 6.4), et depuis 1.9.0 le générateur ceux de la garde de ses arbres (section 6.1) : la confrontation, qui ne distingue pas les systèmes, les compte avec ceux du binôme.
- Une décision vise une enveloppe du journal de son propre système, où les numéros recommencent à 1 ; une réponse compte sous la règle du refus qu'elle vise.
- Les enveloppes de l'acceptable n'ont pas de profondeur : elles ne font ni retour ni récurrence (module `confrontation`) ; une réponse à un refus n'est pas un écart, et ne compte pas parmi ceux d'un invariant (module `systemes`) (D8.INV-1).

## 2. Par règle

Pour chaque règle qu'un refus cite, `confronter` rend le nombre de refus, de dérogations et de faux refus, les systèmes qui les ont produits et le nombre d'instances où ils ont paru (D8.INV-1) : la fréquence de la règle, par système et par instance. Un refus sans faux refus, c'est la règle qui joue ; seule sa fréquence est rendue. Des dérogations répétées sur une règle propre déclarée dérogeable se lisent ici, sans faire de proposition.

## 3. Règle trop large

Une règle que le dépôt définit, déclarée infondée par des faux refus dans au moins deux instances distinctes, fait un candidat de sorte `faux-refus` : une règle trop large (D8.INV-2). Il va à la spécification qui définit la règle, celle de son préfixe, à sa version courante : le socle de l'acceptable pour une règle `SA`, Agent2Dev ou Agent2Test pour une règle de leur constitution. Il porte :

- `systeme` : la spécification qui définit la règle ; `versions` : sa version courante ;
- `motif` : `faux-refus-` suivi de la règle, en minuscules et tirets (`faux-refus-socle-acceptable-sa1-inv-1`) ; aucune profondeur ;
- `invariant` et `systemes` : la règle, et les systèmes dont les faux refus la citent ;
- le nombre d'instances et de faux refus, et les références tronquées des faux refus, `<8 caractères de l'instance>:<système>:<numéro>`.

Des faux refus d'une seule instance ne font que se compter : son référent les lit dans sa vue de gouvernance. `confronter` liste les candidats par faux refus après les autres ; `proposer` les écrit comme eux (module `propositions`).

La ratification décide de ce qui change, dans une version de la spécification visée et selon son contrat : une règle de sûreté ne s'affaiblit jamais, et aucune entrée du noyau ne se retire (`socle-acceptable:SA7.INV-2`). La réponse à une règle trop large est donc une précision de la règle, ou de l'entrée de constitution qui l'applique, un chemin par un kit, selon le contrat que le socle en décrit depuis sa version 1.1.0, ou le refus de la proposition. La révision du noyau suit `EVOLUTION.md`, section 10.7 : elle ne fait qu'y ajouter. Une proposition par faux refus ne se ratifie qu'avec son examen indépendant (module `examens`), et la version qui précise une entrée de constitution, si elle la relâche, cite le sien.

## 4. Effet

L'effet d'une proposition par faux refus ratifiée se mesure comme celui des autres (module `suivi`), sur les enveloppes de la spécification qui définit la règle : le motif y est celui des faux refus qui la citent. Le socle de l'acceptable n'exporte pas, et les enveloppes du binôme ne portent pas sa version : l'effet d'une proposition sur une règle du noyau reste indécidable, et se lit dans les faux refus du binôme, par règle.

## 5. Recette

| Invariant | Tests |
|---|---|
| D8.INV-1 | `tests/observatoire.test.mjs` : « D8 : les refus se confrontent par règle : refus, dérogations et faux refus comptés par système et par instance ; aucun ne fait de retour, de récurrence ni de candidat par invariant » ; « D2 : une décision vise une enveloppe du journal de son propre système : la décision d'un système ne retient pas la proposition d'un autre » ; « D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d'une seule instance ne font que se compter » ; « D8 et D9 : les refus de la garde de l'orchestrateur, ses réponses et les étapes de son kit dev, exportés par lui, se confrontent avec ceux du binôme, par règle et par système » ; « D8 et D9, depuis 1.9.0 : les refus de la garde du générateur, les réponses du développeur et les étapes de ses kits dev et démo, exportés par lui, se confrontent avec ceux des autres systèmes ; un kit démo appliqué sans retour arrière compte sans nettoyage déclaré, comme un kit test » |
| D8.INV-2 | `tests/observatoire.test.mjs` : « D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d'une seule instance ne font que se compter » ; « D8 : les refus se confrontent par règle : refus, dérogations et faux refus comptés par système et par instance ; aucun ne fait de retour, de récurrence ni de candidat par invariant » |
<<<FIN modules/acceptable/SKILL.md>>>

<<<FICHIER modules/kits/SKILL.md>>>
---
name: kits
description: Confrontation des kits du binôme, depuis 1.8.1 de l'orchestrateur et depuis 1.9.0 du générateur (D9) : les étapes d'un kit, remise, validation, application ou échec, retour arrière, reconnues à l'ancre de leur kit ; comptées par système et par environnement, kits en attente d'application et kits test et démo sans nettoyage déclaré compris, avec leurs instances ; aucun retour, aucune récurrence, aucun candidat. À lire pour lire les comptes des kits que rend confronter.
dimensions: [D9]
status: active
---

# Module `kits` (D9)

Le binôme remet des kits, qu'une fabrication de l'hôte applique après la validation d'un humain (socle de l'acceptable, section 11) : Agent2Dev le kit dev d'un scénario, Agent2Test le kit test d'une campagne. L'export du binôme en traduit chaque étape (module `export-binome` ; socle d'observation, section 6.6). Depuis 1.8.1, l'orchestrateur remet aussi un kit dev, et exporte lui-même ses étapes (section 6.10) ; depuis 1.9.0, le skill racine d'un arbre de skills de ticket remet un kit dev et un kit démo, que le générateur exporte du champ de l'arbre (section 6.1). Ils se comptent de même, sous le nom de leur système. Ce module dit ce que l'observatoire en fait : des comptes, sans proposition.

## 1. Enveloppes des kits

- Une enveloppe de kit porte l'ancre de nature `kit`, l'empreinte salée de l'empreinte de son patch, et le motif `kit-` suivi de l'environnement, `kit-dev`, `kit-test` ou, depuis 1.9.0, `kit-demo`. Les étapes d'un même kit, d'un même système et d'une même instance, partagent cette ancre : la remise, de nature `remis` ; la validation, une décision de nature `validation` et de valeur `retenue`, qui vise la remise ; l'application, de nature `applique` ou `echec` ; le retour arrière, de nature `retour-arriere`.
- Sans profondeur ni invariant, et de cible `instance`, une enveloppe de kit ne fait ni retour ni récurrence (module `confrontation`), ni écart (module `systemes`), ni refus (module `acceptable`) ; une validation, qui vise une remise et non une proposition, ne retient rien (D9.INV-1).

## 2. Comptes

Pour chaque système et chaque environnement, `confronter` rend, dans sa rubrique `kits` :

| Compte | Ce qu'il compte |
|---|---|
| `remis` | les kits dont la remise a paru |
| `valides` | les kits validés |
| `appliques` | les kits appliqués, déclarés réussis |
| `echecs` | les kits en échec ; un échec comprend le retour arrière que la fabrication a fait |
| `retoursArriere` | les kits appliqués, puis défaits |
| `enAttente` | les kits validés, ni appliqués ni en échec |
| `nonNettoyes` | les kits test et, depuis 1.9.0, démo appliqués dont le nettoyage, leur retour arrière, n'a pas été déclaré ; un kit dev n'en a pas |
| `instances` | le nombre d'instances où ces kits ont paru |

Un kit se compte une fois, par son ancre, quel que soit le nombre de ses étapes (D9.INV-1). Un kit en attente, ou un kit test ou démo non nettoyé, peut n'être qu'en cours : les comptes disent où en est chaque instance, ils ne jugent pas. La sortie de `confronter` dit « kit démo » ; son JSON garde `demo`.

## 3. Aucune proposition

Un kit ne cite aucune règle, et un échec n'a pas d'objet à proposer à une spécification : la confrontation des kits ne fait aucun candidat, et `proposer` n'écrit rien pour eux (plan du jalon J3e, décision Y2). Le référent lit les comptes, instance après instance. Une proposition sur les kits attendra des données réelles, quand le binôme sera construit, et une version de cette spécification.

## 4. Recette

| Invariant | Tests |
|---|---|
| D9.INV-1 | `tests/observatoire.test.mjs` : « D9 : les kits se comptent par système et par environnement, remis, validés, appliqués, en échec, défaits, en attente, sans nettoyage, avec leurs instances ; aucun ne fait de retour, de récurrence ni de candidat » ; « D8 et D9 : les refus de la garde de l'orchestrateur, ses réponses et les étapes de son kit dev, exportés par lui, se confrontent avec ceux du binôme, par règle et par système » ; « D8 et D9, depuis 1.9.0 : les refus de la garde du générateur, les réponses du développeur et les étapes de ses kits dev et démo, exportés par lui, se confrontent avec ceux des autres systèmes ; un kit démo appliqué sans retour arrière compte sans nettoyage déclaré, comme un kit test » ; `tests/export-binome.test.mjs` : « D7 : la rubrique kits devient des enveloppes : remise, validation qui vise la remise, application ou échec, retour arrière, reliées par l'ancre du kit ; un échec, une seule enveloppe ; refus et étapes d'une même source dans l'ordre de leur numéro » |
<<<FIN modules/kits/SKILL.md>>>

<<<FICHIER modules/signaux/SKILL.md>>>
---
name: signaux
description: Confrontation des signaux du deuxième couplage (D10) : décisions d'Agent2Dev aux points de validation et délais de décision, reconnus à la présentation qu'elles visent ; comptés par système et par point, retenues, amendées, refusées, en attente, délais médian et maximal lus dans la mesure de chaque décision, avec leurs instances ; au-delà de son seuil, sur vingt décisions d'une instance, un signal fait un candidat « signal », à Agent2Dev ; aucun retour, aucune récurrence, aucun classement de personnes. À lire pour lire les signaux que rend confronter, et les propositions qu'ils font.
dimensions: [D10]
status: active
---

# Module `signaux` (D10)

Le deuxième couplage du troisième ordre relie la description à la pratique : le dépôt observe ce que ses spécifications font aux personnes qui s'en servent (`EVOLUTION.md`, section 10.3). Son catalogue nomme, pour chaque clause de second ordre qui décrit un effet sur des personnes, le signal qui l'observe (`EVOLUTION.md`, section 10.6). Deux de ces signaux sortent de leur instance depuis la version 1.4.0, par l'export du binôme (module `export-binome` ; socle d'observation, section 6.7) : les décisions d'Agent2Dev au point V2, qui observent la clause d'agent-tdd-jira, ses critères et ses scénarios devenus la définition de « terminé », et les délais de décision avec les décisions en attente, qui observent celle d'agents-paralleles-gitlab, la charge de validation du développeur. Ce module dit ce que l'observatoire en fait : des comptes.

## 1. Enveloppes des points

- Une présentation est une observation de nature `presente`, de motif `point-` suivi du point, `point-v0` à `point-v5`, au nom d'Agent2Dev.
- Une décision est une décision de même motif, qui vise sa présentation dans le journal de son système, avec la valeur `retenue`, `amendee` ou `refusee` ; sa nature est la valeur prise au point, `valider`, `corriger` ou une autre ; son champ `mesure`, `delai-decision`, porte le délai en secondes, calculé à la source.
- Sans profondeur ni invariant, et de cible `instance`, une enveloppe de point ne fait ni retour, ni récurrence (module `confrontation`), ni écart (module `systemes`), ni refus (module `acceptable`) ; une décision retenue vise une présentation, pas une proposition : elle ne fait remonter aucun retour (D10.INV-1).

## 2. Comptes

Pour chaque système et chaque point, `confronter` rend, dans sa rubrique `signaux` :

| Compte | Ce qu'il compte |
|---|---|
| `presentes` | les présentations du point |
| `retenues`, `amendees`, `refusees` | les décisions, selon leur valeur sur la présentation |
| `enAttente` | les présentations qu'aucune décision ne vise encore |
| `delaiMedian`, `delaiMax` | les délais médian et maximal des décisions, en secondes, lus dans leur mesure ; `null` sans décision |
| `instances` | le nombre d'instances où le point a paru |

Le délai se lit dans la mesure de la décision, jamais dans les dates des enveloppes, que l'export peut avancer pour garder un journal dans l'ordre du temps (D10.INV-1). La ligne de commande l'écrit en secondes, en minutes ou en heures.

## 3. Lecture et limites

- Un signal se lit avec un autre, comme le dit le catalogue : les décisions amendées ou refusées au point V2 avec les présentations de V2 ; le délai de décision avec les présentations en attente et les demandes menées de front.
- Un signal ne classe jamais des personnes : le sujet d'une décision est un rôle, `developpeur`, et les comptes vont par système et par point, jamais par personne.
- Un signal ne cite aucune règle, et ne fait ni retour, ni récurrence : il ne propose qu'au-delà de son seuil (section 4).

## 4. Candidats et propositions « signal »

Depuis la version 1.13.0, chacun des deux signaux propose au-delà de son seuil (plan du jalon J4d ; D10.INV-2) :

| Signal | Décisions retenues | Seuil | Motif | Clause du catalogue |
|---|---|---|---|---|
| le point V2 | celles du point V2 | la moitié au moins amendées ou refusées | `signal-point-v2` | `agent-tdd-jira` |
| le délai de décision | celles qui portent un délai, tous points confondus | un délai médian d'au moins 24 heures | `signal-delai-decision` | `agents-paralleles-gitlab` |

- Dans une instance, au moins vingt décisions d'Agent2Dev que le signal retient, et son seuil atteint, font un candidat de la sorte `signal`, à `agent2dev`, dès une instance, sans profondeur ni invariant. Ses références sont ces décisions ; ses versions, celles d'Agent2Dev qui les ont prises ; ses mesures, par instance : les décisions, et les amendées ou refusées, ou le délai médian.
- La proposition s'écrit `AAAA-MM-JJ-agent2dev-signal-point-v2.md` ou `AAAA-MM-JJ-agent2dev-signal-delai-decision.md` (module `propositions`). Son corps nomme la clause que le signal observe, ce avec quoi il se lit, et les mesures de chaque instance ; il rappelle qu'un seuil est une convention ratifiée, qu'un signal au-delà ne dit pas que la méthode est en faute, et que, d'une seule instance, il dit la pratique d'un seul poste.
- Elle va à Agent2Dev, qui présente aux points : le changement peut toucher la clause du catalogue, que la pratique n'atteint que par une version d'Agent2Dev qui l'épingle, ou la présentation au point. C'est donc dans les décisions d'Agent2Dev que le suivi en lit l'effet (module `suivi`, D5.INV-3).
- Ouverte ou ratifiée, elle ne se répète pas ; refusée, elle ne revient qu'avec une instance nouvelle, absente de ses références (D4.INV-2).
- Les présentations en attente ne font pas de seuil : une présentation récente attend sans être en retard. Le corps les fait lire avec le délai, comme les demandes menées de front, que l'export ne porte pas.

## 5. Recette

| Invariant | Tests |
|---|---|
| D10.INV-1 | `tests/observatoire.test.mjs` : « D10 : les décisions aux points de validation se comptent par système et par point, retenues, amendées, refusées, en attente, avec leurs délais médian et maximal et leurs instances ; aucun candidat » ; `tests/export-binome.test.mjs` : « D7 : la rubrique points d'Agent2Dev devient des enveloppes : la présentation, puis sa décision, qui la vise avec sa valeur et porte le délai de décision calculé à la source, juste même quand la date est avancée ; rien en clair » |
| D10.INV-2 | `tests/observatoire.test.mjs` : « D10 : un signal au-delà de son seuil, sur vingt décisions d'une instance, fait un candidat signal à agent2dev, dès une instance : au point V2, la moitié au moins amendées ou refusées ; un délai médian d'au moins 24 heures ; en deçà, des comptes » |
<<<FIN modules/signaux/SKILL.md>>>

<<<FICHIER modules/revisions/SKILL.md>>>
---
name: revisions
description: Confrontation des révisions (D12) : examens et publications de la constitution d'Agent2Dev et d'Agent2Test, entrées de leur grand livre exportées par la rubrique revisions, reliées par l'ancre de la constitution ; comptés par système, publications par sens, entrées relâchées lues dans la mesure de chaque publication, examens par avis, avec leurs instances ; aucun retour, aucune récurrence, aucun candidat. À lire pour lire les révisions que rend confronter.
dimensions: [D12]
status: active
---

# Module `revisions` (D12)

La constitution d'une instance du binôme est sa forme propre : elle ne change que par sa publication, commande humaine, qui la classe, et un relâchement n'y passe qu'avec l'examen d'un observateur sur un autre modèle et ses preuves (`EVOLUTION.md`, section 10.7 ; Agent2Dev et Agent2Test, module `revision`, D28). Chaque examen et chaque publication s'inscrivent au grand livre de l'instance, et sortent, depuis la version 1.6.0, par l'export du binôme (module `export-binome` ; socle d'observation, section 6.8). Ce module dit ce que l'observatoire en fait : des comptes, qui rendent observable, d'une instance à l'autre, la dérive de la forme propre que la révision gouverne.

## 1. Enveloppes des révisions

- Une publication est une observation du référent, sujet `referent`, au niveau `humain`, de motif `revision-constitution`, de nature son sens, `premiere`, `neutre`, `renforcement` ou `relachement`, avec la mesure `relachements`, le nombre de ses relâchements.
- Un examen est une observation de l'observateur extérieur, sujet `observateur-externe`, au niveau `N3`, de même motif, de nature son avis, `favorable`, `reserve` ou `defavorable` ; il précède, de la même ancre, la publication en relâchement qu'il a permise.
- L'ancre est la constitution, par l'empreinte salée de son empreinte ; la source, le grand livre de l'instance, par sa référence salée, et le numéro de l'entrée : une révision que portent plusieurs livrables ou journaux de tests ne s'exporte qu'une fois.
- Sans profondeur ni invariant, et de cible `instance`, une enveloppe de révision ne fait ni retour, ni récurrence (module `confrontation`), ni écart (module `systemes`), ni refus (module `acceptable`) ; un relâchement examiné est une décision du développeur, que l'observatoire compte sans la juger (D12.INV-1).

## 2. Comptes

Pour chaque système, `confronter` rend, dans sa rubrique `revisions` :

| Compte | Ce qu'il compte |
|---|---|
| `publications` | les publications de la constitution |
| `premieres`, `neutres`, `renforcements`, `relachements` | les publications, selon leur sens |
| `entreesRelachees` | les relâchements des publications, lus dans leur mesure |
| `examens` | les examens |
| `favorables`, `reserves`, `defavorables` | les examens, selon leur avis |
| `instances` | le nombre d'instances où une révision a paru |

La ligne de commande les écrit sous le titre « révisions des constitutions : des comptes, sans candidat », une ligne par système ; `--json` rend la rubrique telle quelle.

## 3. Lecture et limites

- Les comptes se lisent ensemble : des relâchements sans renforcement, d'une instance à l'autre, disent une constitution d'exemple trop stricte, ou une gouvernance trop lâche ; des examens défavorables suivis de publications, des réponses que le développeur a données.
- L'examen et ses preuves restent dans l'instance : l'observatoire n'en voit que l'avis, ni la version de la constitution, ni le fichier d'examen, ni la réponse, ni les faux refus cités, ni l'incident.
- Le modèle de l'examinateur se déclare sans se prouver, dans l'instance comme dans le dépôt (point d'extension E2).
- Aucune proposition : une révision ne cite aucune règle, et la confrontation des révisions ne fait aucun candidat. Une proposition sur les révisions, par exemple une constitution d'exemple que plusieurs instances relâchent de la même façon, attendra des données réelles (point d'extension E5).

## 4. Recette

| Invariant | Tests |
|---|---|
| D12.INV-1 | `tests/observatoire.test.mjs` : « D12 : les révisions des constitutions se comptent par système : publications par sens, entrées relâchées, examens par avis, et instances ; aucun candidat » ; `tests/export-binome.test.mjs` : « D7 : la rubrique revisions du binôme devient des enveloppes : l'examen, de l'observateur extérieur, puis la publication, du référent, avec ses relâchements comptés, reliés par l'ancre de la constitution ; une fois chacune, quelles que soient les sources ; rien en clair » |
<<<FIN modules/revisions/SKILL.md>>>

<<<FICHIER modules/etat/SKILL.md>>>
---
name: etat
description: État de l'écosystème vu par l'observatoire (pour chaque instance, chaque système qui exporte et sa dernière version, comparée à la version que le dépôt publie : à jour, en retard ou inconnue ; enveloppes écartées ; propositions par statut ; la ligne minimisée « Instances lues », à citer au CHANGELOG). À lire pour lire l'état de l'écosystème, ou le citer.
dimensions: [D3]
status: active
---

# Module `etat` (D3)

Le premier couplage du troisième ordre observe aussi l'état de l'écosystème lui-même : quelles versions des spécifications sont en usage, dans quelles instances (`EVOLUTION.md`, section 10.3). Les transmissions descendent du dépôt vers les projets ; l'état dit où elles sont arrivées.

## 1. Ce que dit `etat`

- Pour chaque instance : ses projets inscrits, le nombre de ses enveloppes et la date de la dernière.
- Pour chaque système qu'elle exporte, le générateur, l'orchestrateur, Agent2Dev et Agent2Test, chacun par son journal : les versions vues, la dernière, la version publiée par le dépôt, et l'écart : à jour, en retard, ou inconnue quand le dépôt n'a pas publié cette version (D3.INV-1).
- Le nombre d'enveloppes écartées, d'un système ou d'une version inconnus (module `releve`).
- Les propositions du dépôt, par statut : ouvertes, ratifiées, refusées.

Une instance en retard n'est pas une faute : c'est un fait de l'écosystème, que le développeur lit avant de confronter, car une récurrence vue sur une version ancienne peut être déjà traitée par une version publiée depuis.

## 2. La ligne à citer

`etat --ligne [--date AAAA-MM-JJ]` résume le magasin du poste en une ligne, que le développeur cite au CHANGELOG quand il veut que le dépôt garde trace de données réelles (D3.INV-2) :

```
- Instances lues (magasin du poste, le 2026-12-08) : 2 instances, 412 enveloppes, dont aucune écartée ; instances par système : generateur-skill-ticket 2, orchestrateur-c7e 1 ; candidats : 1 retour, 3 récurrences, aucun invariant, aucune règle trop large, aucune valeur, aucun signal ; propositions du dépôt : 2 ouvertes, aucune ratifiée, aucune refusée
```

- Des nombres et des noms de spécification seulement : ni empreinte d'instance, ni date d'enveloppe, ni chemin, ni clé de ticket. Un système que le dépôt ne connaît pas n'y est pas nommé : ses enveloppes comptent parmi les écartées.
- La date est celle de la lecture, ou celle de `--date`.
- Le vérificateur du dépôt contrôle que chaque ligne citée a la forme que la commande écrit, accords et ordre compris, et que ses systèmes sont des spécifications du dépôt, chacun dans au plus autant d'instances que la ligne en compte. Il n'en recalcule pas les nombres : le magasin reste sur le poste, et la ligne vaut ce que vaut l'inscription.

## 3. Recette

| Invariant | Tests |
|---|---|
| D3.INV-1 | `tests/observatoire.test.mjs` : « D3 : chaque instance est comparée aux versions publiées des systèmes qu'elle exporte : à jour, en retard, ou inconnue » ; « D1 : une enveloppe d'un système ou d'une version inconnus du dépôt est écartée de toute confrontation et signalée » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » ; « D8 : les refus se confrontent par règle : refus, dérogations et faux refus comptés par système et par instance ; aucun ne fait de retour, de récurrence ni de candidat par invariant » |
| D3.INV-2 | `tests/observatoire.test.mjs` : « D3 : etat --ligne résume le magasin du poste en une ligne à citer, des nombres et des noms de spécification seulement ; le vérificateur en contrôle la forme, sans en recalculer les nombres » |
<<<FIN modules/etat/SKILL.md>>>

<<<FICHIER modules/propositions/SKILL.md>>>
---
name: propositions
description: Propositions de l'observatoire au dépôt (format observatoire.proposition/1, en-tête minimisé, corps rédigé par le développeur, fichier dans observatoire/propositions/, pull request et ratification humaines, statut inscrit par la ratification, propositions jamais répétées). À lire pour écrire, relire ou ratifier une proposition.
dimensions: [D4]
status: active
---

# Module `propositions` (D4)

Une proposition est ce qui remonte d'un candidat jusqu'au dépôt : un fichier, apporté par une pull request que le développeur ouvre, et que la ratification décide. L'observatoire l'écrit ; il ne l'applique jamais (`EVOLUTION.md`, section 10.5, règle 4).

## 1. Fichier

`proposer` écrit une proposition par candidat nouveau dans `observatoire/propositions/`, à la racine du clone, sous le nom `AAAA-MM-JJ-<système>-<motif>-<profondeur>.md`, sans profondeur pour un candidat qui n'en a pas, comme un candidat par invariant, par faux refus, par valeur ou par signal. Le développeur la relit, rédige sous « Ce qui change » la règle à changer et pourquoi, la commite et ouvre la pull request ; l'observatoire ne commite, ne pousse ni ne publie rien, et n'écrit dans le dépôt que ces fichiers (D4.INV-2).

## 2. En-tête

L'en-tête, entre deux lignes `---`, suit le format `observatoire.proposition/1`. Il ne porte que des valeurs minimisées (D4.INV-1) :

| Clé | Valeur |
|---|---|
| `format` | `observatoire.proposition/1` |
| `date` | le jour de la proposition, AAAA-MM-JJ |
| `systeme` | le nom de la spécification visée ; pour une proposition par signal, `agent2dev` |
| `versions` | les versions du système vues dans les enveloppes, entre crochets ; pour une proposition par invariant ou par faux refus, la version courante de la spécification qui le définit ; pour une proposition par valeur, les versions de la méthode évaluées ; pour une proposition par signal, les versions d'Agent2Dev qui ont pris ses décisions |
| `sorte` | `retour`, `recurrence`, `invariant`, `faux-refus`, depuis 1.8.0 `valeur` ou, depuis 1.13.0, `signal` |
| `motif` | le motif, en minuscules et tirets ; pour une proposition par invariant, `ecart-` suivi de l'invariant ; par faux refus, `faux-refus-` suivi de la règle ; par valeur, `valeur-q` ou `valeur-r`, l'indicateur sans effet observé, pour le système `orchestrateur-c7e` ; par signal, `signal-point-v2` ou `signal-delai-decision`, le signal au-delà de son seuil, pour le système `agent2dev` |
| `invariant` | pour une proposition par invariant ou par faux refus seulement : l'invariant du dépôt, préfixé par la spécification visée |
| `systemes` | pour une proposition par invariant ou par faux refus seulement : les systèmes dont les écarts, ou les faux refus, citent l'invariant, entre crochets |
| `profondeur` | `macro`, `meso-contrats`, `meso-composants` ou `micro` ; facultative, absente d'une proposition par invariant, par faux refus, par valeur ou par signal |
| `instances`, `enveloppes` | des nombres |
| `references` | les références tronquées des enveloppes, `<8 caractères de l'instance>:<numéro>`, entre crochets ; pour une proposition par invariant ou par faux refus, `<8 caractères de l'instance>:<système>:<numéro>`, d'un système de `systemes` |
| `statut` | `ouverte`, `ratifiee` ou `refusee` |
| `version` | pour une proposition ratifiée seulement : la version du système qui la porte |
| `pr` | pour une proposition décidée : le numéro de la pull request qui l'a décidée |

Toute autre clé, toute valeur hors de ces formes, refusent la proposition. L'invariant et les systèmes sont des identifiants du dépôt, comme le système et le motif. Aucun texte, chemin, clé de ticket ni nom d'une instance n'entre dans l'en-tête ; le corps, rédigé par le développeur, n'en contient pas davantage.

## 3. Statut et répétition

- La pull request de ratification inscrit le statut dans l'en-tête : `statut: ratifiee`, avec `version` et `pr`, ou `statut: refusee`, avec `pr`. C'est ce statut que suit le module `suivi`.
- Une ratification apporte l'examen de la proposition, du même nom dans `observatoire/examens/`, l'avis d'un examinateur indépendant sur un autre modèle ; un refus n'en demande pas (module `examens`, D11.INV-1). Le format des propositions ne change pas pour autant : l'examen est un fichier à part, que l'observatoire n'écrit pas.
- Une proposition ouverte ou ratifiée ne se répète pas ; une proposition refusée ne revient qu'avec une instance nouvelle, absente de ses références (D4.INV-2), et une proposition par valeur, avec une campagne nouvelle, son verdict absent de ses références (module `campagnes`, D14.INV-1). Une proposition se reconnaît à son système, son motif et sa profondeur ; une proposition par invariant, par faux refus, par valeur ou par signal, à sa sorte, son système et son motif, et ne se confond avec aucune autre sorte. Une proposition par signal refusée revient, comme toute autre, avec une instance nouvelle (module `signaux`). Le corps d'une proposition par faux refus rappelle qu'une règle de sûreté ne s'affaiblit jamais (module `acceptable`).

## 4. Recette

| Invariant | Tests |
|---|---|
| D4.INV-1 | `tests/observatoire.test.mjs` : « D4 : une proposition ne porte que des valeurs minimisées, et aucun texte, chemin ni nom d'une instance n'entre dans le dépôt » ; « D6 : un candidat par invariant se propose à la spécification qui le définit, avec les systèmes qui l'ont relevé, et ses références nomment le système de chaque enveloppe » ; « D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d'une seule instance ne font que se compter » ; « D14 : une proposition valeur suit le format, à l'orchestrateur ; refusée, elle ne revient qu'avec une campagne nouvelle » ; `tests/specification.test.mjs` : « spécification : chaque proposition du dépôt suit le format observatoire.proposition/1, et leur dossier a son README » |
| D4.INV-2 | `tests/observatoire.test.mjs` : « D4 : l'observatoire n'écrit dans le dépôt que des propositions, sans toucher aux projets ; une ouverte ou une ratifiée ne se répète pas, une refusée ne revient qu'avec une instance nouvelle » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » ; « D14 : une proposition valeur suit le format, à l'orchestrateur ; refusée, elle ne revient qu'avec une campagne nouvelle » |
<<<FIN modules/propositions/SKILL.md>>>

<<<FICHIER modules/examens/SKILL.md>>>
---
name: examens
description: Examens indépendants de l'observatoire (format observatoire.examen/1, fichier dans observatoire/examens/, l'avis d'un observateur sur un autre modèle que celui qui a préparé le changement, avant la ratification d'une proposition ou le relâchement d'une forme propre du dépôt, contrat d'évolution compris, et, dans une instance du binôme, avant le relâchement de sa constitution, sous constitution/examens/ ; un avis ne décide jamais, et le développeur ratifie seul). À lire pour examiner une proposition ou une version, ou pour ratifier ce qu'un examen précède.
dimensions: [D11]
status: active
---

# Module `examens` (D11)

Un examen est l'avis d'un examinateur indépendant sur un changement que le développeur décide seul : la ratification d'une proposition de l'observatoire, ou le relâchement d'une forme propre du dépôt, une constitution d'exemple avec ses méta-critères ou, depuis la version 1.10.0, le contrat d'évolution lui-même (`EVOLUTION.md`, section 10.7). Il apporte un regard extérieur au modèle qui a préparé le changement ; il ne décide jamais (D11.INV-1). Depuis la version 1.6.0, le même format sert dans les instances du binôme, où il précède le relâchement de leur constitution (Agent2Dev et Agent2Test, module `revision`).

## 1. L'examinateur

- Un observateur sur un autre modèle que celui qui a préparé le changement : dans Gemini CLI, par exemple, un sous-agent qui déclare son modèle (champ `model` de sa définition), autre que celui de la session qui a préparé la proposition ou la version.
- Il n'a pas pris part au changement. Il lit la proposition, ou le journal et le diff de la version, et les spécifications qu'ils visent ; il n'écrit que son examen, et aucun autre fichier.
- Il juge : les preuves portent-elles le changement ? Une règle de sûreté s'affaiblit-elle ? La migration dit-elle ce que les constitutions et les instances ont à faire ? Que coûterait le refus ? Il conclut par un avis, `favorable`, `reserve` ou `defavorable`.

## 2. Fichier

Un examen par objet, dans `observatoire/examens/`, à la racine du clone :

- l'examen d'une proposition porte le nom de son fichier : `observatoire/examens/2026-12-01-agent2dev-faux-refus-agent2dev-d1-inv-5.md` examine `observatoire/propositions/2026-12-01-agent2dev-faux-refus-agent2dev-d1-inv-5.md` ;
- l'examen d'une version qui relâche une forme propre s'appelle `<spécification>-<version>.md`, comme `observatoire/examens/agent2dev-1.6.0.md` ;
- l'examen d'une version du contrat d'évolution qui le relâche s'appelle `evolution-<version>.md`, comme `observatoire/examens/evolution-1.1.0.md` ;
- dans une instance du binôme, l'examen d'une constitution vit dans le projet d'Agent2Dev ou d'Agent2Test, `constitution/examens/<version>.md`, comme `constitution/examens/2.3.0.md`, jamais dans le dépôt.

L'en-tête, entre deux lignes `---`, suit le format `observatoire.examen/1` :

| Clé | Valeur |
|---|---|
| `format` | `observatoire.examen/1` |
| `date` | le jour de l'examen, AAAA-MM-JJ |
| `objet` | `proposition`, `specification`, `constitution` ou `evolution` |
| `systeme`, `version` | pour l'examen d'une spécification : son nom, et la version qui porte le relâchement ; pour celui d'une constitution : son système, `agent2dev` ou `agent2test`, et la version de la constitution ; pour celui du contrat d'évolution : sa seule `version`, celle qui le relâche, sans `systeme` ; absents pour une proposition |
| `examinateur` | `observateur-externe`, un rôle |
| `modele` | le modèle de l'examinateur, en minuscules, chiffres, points et tirets ; déclaré |
| `avis` | `favorable`, `reserve` ou `defavorable` |

Toute autre clé, toute valeur hors de ces formes, refusent l'examen. Le corps commence par `## Avis`, suivi des points de l'examinateur ; comme le corps d'une proposition, il ne porte ni texte d'une instance, ni chemin, ni clé de ticket, ni nom (D11.INV-2).

```markdown
---
format: observatoire.examen/1
date: 2026-12-01
objet: proposition
examinateur: observateur-externe
modele: gemini-3-flash-preview
avis: reserve
---

## Avis

- Les faux refus viennent de deux instances, sur le même motif : la règle est trop large pour les commandes de lecture.
- Préciser l'entrée de la constitution plutôt que la retirer : la règle du noyau qu'elle applique reste entière.
```

## 3. Ce que l'examen précède

- **Ratifier une proposition** : la pull request qui inscrit `statut: ratifiee` apporte aussi son examen, du même nom. Refuser une proposition n'en demande pas : c'est le sens sûr (D11.INV-1).
- **Relâcher une forme propre** : la version qui relâche une constitution d'exemple cite à son journal son examen, `observatoire/examens/<spécification>-<version>.md`, avec ses preuves et sa migration. Le noyau du socle de l'acceptable ne se relâche jamais (`socle-acceptable:SA7.INV-2`).
- **Relâcher le contrat d'évolution** : la version d'`EVOLUTION.md` qui retire ou reformule une règle cite à son journal son examen, `observatoire/examens/evolution-<version>.md`, avec ses preuves et sa migration ; une règle de sûreté ne se relâche jamais (`observatoire`, D13.INV-5, module `depot`).
- **Relâcher la constitution d'une instance** : la publication d'Agent2Dev ou d'Agent2Test exige l'examen de la version candidate, contrôle son en-tête, et l'inscrit au grand livre avec la publication qu'il permet ; l'observatoire n'en voit que l'avis, par l'export du binôme (D12).
- **Avis défavorable** : le développeur peut ratifier contre lui. Il lui répond alors, sous un titre `## Réponse à l'examen` dans le corps de la proposition, ou par « Réponse à l'examen » au journal de la version ; dans une instance, par la réponse que la publication exige, `--reponse`.

## 4. Contrôle

`observatoire.mjs verifier` et `tools/verifier.mjs` contrôlent le format de chaque examen, que l'examen d'une proposition a sa proposition, qu'une proposition ratifiée a son examen, qui la vise, et qu'un avis défavorable a sa réponse ; le vérificateur, en outre, qu'une version qui relâche une forme propre, le contrat d'évolution compris, cite le sien. Un examen d'objet `constitution` est refusé dans `observatoire/examens/` : il vit dans son instance. L'observatoire n'écrit aucun examen : il ne lit que ceux qu'écrivent les examinateurs, et n'écrit dans le dépôt que des propositions (D4.INV-2).

## 5. Recette

| Invariant | Tests |
|---|---|
| D11.INV-1 | `tests/observatoire.test.mjs` : « D11 : une proposition ne se ratifie qu'avec son examen, du même nom, qui la vise ; contre un avis défavorable, elle lui répond ; un refus n'en demande pas » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D11.INV-2 | `tests/observatoire.test.mjs` : « D11 : un examen suit le format observatoire.examen/1 : en-tête fermé, objet et cible, examinateur, modèle et avis, corps sous ## Avis » ; « D11 : une proposition ne se ratifie qu'avec son examen, du même nom, qui la vise ; contre un avis défavorable, elle lui répond ; un refus n'en demande pas » |

Le relâchement d'une forme propre se recette dans `tools/verifier.test.mjs` : « formes propres : une constitution d'exemple relâchée cite son examen, ses preuves et sa migration ; un autre changement, sa migration » ; celui du contrat d'évolution, dans `tests/observatoire.test.mjs`, sous D13.INV-5 (module `depot`).
<<<FIN modules/examens/SKILL.md>>>

<<<FICHIER modules/suivi/SKILL.md>>>
---
name: suivi
description: Suivi des propositions de l'observatoire (statut de chaque proposition du dépôt ; pour une ratifiée, part de son motif dans les enveloppes du système avant et après la version qui la porte : effet observé, non observé, ou indécidable sous vingt enveloppes ; pour une proposition « valeur », le premier verdict décisif d'une campagne close sur une version qui la porte ; pour une proposition « signal », son signal dans les décisions d'Agent2Dev avant et après la version qui la porte). À lire pour lire l'effet d'une proposition ratifiée.
dimensions: [D5]
status: active
---

# Module `suivi` (D5)

Une proposition ratifiée entre dans une version, qui descend vers les projets par sa transmission ; les instances qui l'appliquent exportent ensuite des enveloppes à cette version. Le suivi ferme la boucle : il regarde si le motif que la proposition traitait recule dans ces enveloppes. C'est la preuve que la règle 3 d'`EVOLUTION.md`, section 10.5, demande à une boucle du troisième ordre.

## 1. Mesure

- Pour une proposition ratifiée en version V du système S : les enveloppes de S, toutes instances confondues, se partagent entre les versions antérieures à V et les versions V et suivantes.
- De chaque côté, la part du motif est le nombre de signaux de ce motif, à la profondeur de la proposition, rapporté au nombre d'enveloppes de S (module `confrontation`, pour les signaux). Pour une proposition par invariant, S est la spécification qui le définit, et le motif, celui de ses écarts et de ses dérogations qui citent l'invariant, hors réponse à un refus (module `systemes`) ; pour une proposition par faux refus, S est la spécification qui définit la règle, et le motif, celui des faux refus qui la citent (module `acceptable`) ; si S n'exporte pas, comme le socle de l'acceptable, l'effet reste indécidable.
- L'effet est observé si la part recule après V, non observé sinon ; il ne se déclare qu'avec au moins vingt enveloppes de S de part et d'autre, sinon il est indécidable (D5.INV-1).
- Pour une proposition « valeur » (module `campagnes`), l'effet ne se lit pas dans la part d'un motif : c'est le premier verdict décisif, au moins dix paires évaluées, de son indicateur, d'une campagne close sur une version de la méthode égale ou postérieure à V, dans l'ordre des dates des verdicts, puis des instances. Observé s'il l'est ; non observé s'il est non observé ou contraire ; indécidable tant qu'aucun verdict ne l'est, un verdict indécidable ne disant rien (D5.INV-2). `suivre` cite ce verdict, par sa référence tronquée, ses paires et la version évaluée.
- Pour une proposition « signal » (module `signaux`), ratifiée en version V d'Agent2Dev, l'effet se lit dans son signal, recalculé sur les décisions d'Agent2Dev de toutes les instances, prises aux versions antérieures à V, puis à V et après : observé s'il repasse sous son seuil après V, non observé s'il l'atteint encore ; il ne se déclare qu'avec au moins vingt décisions que le signal retient de part et d'autre, sinon il est indécidable (D5.INV-3). `suivre` écrit les décisions de chaque côté, et les amendées ou refusées, ou le délai médian.
- Une proposition ouverte ou refusée n'a pas d'effet à mesurer : `suivre` dit son statut.

Un effet non observé n'invalide pas la ratification : il la rouvre à la conversation, avec ses nombres, dans une proposition nouvelle si le motif persiste.

## 2. Recette

| Invariant | Tests |
|---|---|
| D5.INV-1 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition ratifiée se mesure avant et après sa version : observé, non observé, ou indécidable sous vingt enveloppes » ; « D6 : un candidat par invariant se propose à la spécification qui le définit, avec les systèmes qui l'ont relevé, et ses références nomment le système de chaque enveloppe » ; « D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d'une seule instance ne font que se compter » ; « Ligne de commande : codes de sortie ; le magasin d'épreuve seul est écrit » |
| D5.INV-2 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition valeur ratifiée est le premier verdict décisif d'une campagne close sur une version qui la porte ; indécidable avant » |
| D5.INV-3 | `tests/observatoire.test.mjs` : « D5 : l'effet d'une proposition par signal ratifiée se lit dans les décisions d'Agent2Dev avant et après la version qui la porte : observé sous le seuil, non observé au-delà, indécidable sous vingt décisions de part et d'autre » |
<<<FIN modules/suivi/SKILL.md>>>

<<<FICHIER modules/depot/SKILL.md>>>
---
name: depot
description: Le dépôt observé (D13) : la gouvernance du dépôt Agent2Prompt lue dans son historique Git et son CHANGELOG, hors ligne, sans jeton ; par pull request fusionnée, le délai de son premier commit à sa fusion, ses reprises, les points hors plan que sa consignation dit ratifiés et le délai de cette consignation ; des comptes, médiane et maximum, recalculés à chaque appel, lus avant chaque plan de jalon et cités au CHANGELOG, que le vérificateur recalcule ; le contrat d'évolution, forme propre, comparé à sa version archivée ; les refus de la CI, dans un export versionné que chaque consignation complète d'un relevé de la forge, par le seul outil au réseau, en lecture seule, et dont la CI contrôle la fidélité ; l'état présent de la forge, en direct, jamais cité ; le bilan de la trajectoire, figé à un commit et recalculé à ce commit ; le débit des jalons, plafonné par pull request de jalon, contrôlé contre sa base dans la CI, et nommé dans les comptes au-delà du plafond ; les correctifs de références, certifiés contre la base dans la CI, nommés au CHANGELOG et comptés ; rien n'est écrit ni proposé. À lire pour lancer et lire la commande depot, citer ses comptes dans un plan, réviser EVOLUTION.md, relever la forge à une consignation, ou figer un bilan.
dimensions: [D13]
status: active
---

# Module `depot` (D13)

Le dépôt donne le troisième ordre à ses systèmes ; il se l'applique ici à lui-même (`EVOLUTION.md`, section 10.8). Sa gouvernance a une forme fixe : un plan, sa ratification par le développeur, une pull request par jalon, sa fusion, puis sa consignation, une pull request qui inscrit au CHANGELOG les points au-delà du plan que le développeur a ratifiés, sur une ligne « Décisions ratifiées (pull request n° N) ». Le développeur ratifie seul : sa charge, que l'analyse du passage au troisième ordre nommait déjà comme le goulet, devient observable. Ce module dit ce que l'observatoire en lit, et ce qu'il n'en lit pas ; depuis la version 1.10.0, comment chaque plan cite les comptes lus avant lui, et comment le contrat d'évolution, `EVOLUTION.md`, se garde comme une forme propre ; depuis la version 1.11.0, comment les refus de la CI entrent dans le dépôt, et se comptent ; depuis la version 1.12.0, comment le relevé s'outille, et ce que le réseau peut toucher ; depuis la version 1.15.0, comment le bilan de la trajectoire se fige, et ce qui s'y vérifie ; depuis la version 1.17.0, comment son débit se règle, par un plafond que la CI tient sur chaque pull request de jalon ; depuis la version 1.18.0, comment une version qui ne fait que suivre ses références se dit, se certifie et se compte.

## 1. Ce que la commande lit

```
node specs/observatoire/outils/observatoire.mjs depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne] [--direct]
```

- L'historique Git de la branche courante du clone, en premier parent : les fusions de pull request par merge commit, de sujet « Merge pull request #N from <propriétaire>/<branche> ». Une autre fusion, un commit direct, ou une fusion sans commit propre ne se comptent pas.
- Pour chaque fusion, les commits de la pull request, du premier parent de la fusion à son second, avec leur date de commit.
- Le `CHANGELOG.md` du clone : ses lignes « - Décisions ratifiées (pull request n° N) : … » ; la première d'une pull request compte, le journal allant du plus récent au plus ancien.
- S'il existe, l'export des contrôles de la CI, `observatoire/ci/controles.json` (section 6).

Rien d'autre : ni l'API de la forge, ni jeton, ni réseau, ni le magasin, sauf `--direct`, qui montre en plus l'état présent de la forge (section 6.5) ; la commande n'écrit rien, ni journal, ni enveloppe, ni proposition, et se recalcule à chaque appel (D13.INV-1). `--depuis` ne garde que les pull requests fusionnées ce jour-là ou après. `--jusqua <commit>` lit l'historique jusqu'à ce commit, et le CHANGELOG et l'export tels qu'ils étaient à ce commit : les comptes tels qu'ils se lisaient alors, à l'identique. `--ligne` les écrit en une seule ligne, celle qu'un plan cite (section 4) ; elle ne se combine ni avec `--json`, ni avec `--depuis`, et refuse un clone superficiel. Un clone superficiel tronque l'historique : la commande le signale, et compte ce qu'il garde.

## 2. Comptes

Une pull request de branche `docs/ratification-<n>` est la consignation de la n° n : elle compte pour elle, jamais comme une de plus (D13.INV-2). Pour chaque autre pull request, `--json` rend, dans `pullRequests`, dans l'ordre des fusions :

| Champ | Ce qu'il dit |
|---|---|
| `pr`, `branche`, `fusion` | son numéro, sa branche, la date de sa fusion |
| `commits`, `reprises` | ses commits ; ses reprises, les commits au-delà du premier |
| `delai` | en secondes, de la date du plus ancien de ses commits à celle de sa fusion |
| `consignation` | la pull request qui la consigne, sa fusion et son délai, de la fusion consignée à la sienne ; `null` sans consignation |
| `horsPlan` | le nombre de points hors plan que sa ligne « Décisions ratifiées » dit ratifiés ; `null` si elle n'en a pas, ou ne dit pas leur nombre |
| `ratifiee` | si le CHANGELOG a sa ligne « Décisions ratifiées » |

Et, dans `resume` : le nombre de pull requests ; leur délai médian et maximal ; les pull requests reprises et les commits de plus ; les points hors plan, leur médiane, les lignes lisibles et les lignes en tout ; les consignations, leur délai médian et maximal, et celles qui sont en attente, fusionnées après la dernière pull request consignée, sans consignation ; enfin `refusCi`, les refus de la CI tels que l'export les donne au commit lu, ou `non mesurés` sans export (D13.INV-3, section 6). La ligne de commande écrit ces comptes en six lignes, et une de plus pour les contrôles qui refusent, les durées en secondes, minutes ou heures.

Les points hors plan se lisent dans la ligne, en lettres ou en chiffres : « les huit points au-delà du plan », « les quatre précisions apparues à la réalisation », « le point … », « aucun point … ». Une ligne qui ne dit pas son nombre, comme « la rédaction de la section 10 », reste hors des comptes : un nombre ne se devine pas.

## 3. Lecture et limites

- Les comptes se lisent avant chaque plan de jalon, ensemble, et le plan les cite (section 4) : un délai médian qui monte dit un développeur seul qui ne suit plus ; des reprises, des pull requests rendues avant d'être prêtes ; des points hors plan nombreux, des plans sous-spécifiés ; une consignation en attente, une boucle de gouvernance qui ne s'est pas refermée.
- Le délai part du plus ancien commit d'une pull request, pas de son ouverture, que l'historique ne garde pas : un proxy, qui compte aussi le temps de la rédaction.
- Les refus de la CI ne laissent pas de trace dans l'historique : ils se lisent dans l'export que dépose chaque consignation (section 6), et, sans lui, se déclarent non mesurés, et non nuls. Sur le poste, le jeton de `gh` peut écrire : la lecture seule du relevé tient au code de son outil, que la recette contrôle ; dans la CI, au jeton lui-même. Une poussée forcée efface de la pull request les commits qu'elle remplace, et leurs refus ; une relance remplace la conclusion d'un contrôle par la dernière.
- Seules les fusions par merge commit se lisent : une pull request fusionnée par squash ou par rebase reste hors de vue.
- La ligne qu'un plan cite prouve que ses comptes se tirent de l'historique d'avant lui, pas que le développeur les a lus avant de décider : un indice, déclaré comme tel.
- L'empreinte d'une version du contrat garde ses règles d'une retouche qui ne passe pas par son entrée ; une retouche de l'entrée elle-même ne se voit qu'au diff de la pull request, que le développeur ratifie.
- Un seul sujet ratifie : ces comptes sont ceux d'une gouvernance à un sujet, et ne classent personne.
- Aucune proposition, aucun journal versionné, aucune enveloppe : la gouvernance du dépôt n'est pas un système qui exporte, et l'observatoire ne propose rien sur elle.

## 4. Comptes cités avant le plan

Chaque plan de jalon ratifié cite les comptes lus avant lui (D13.INV-4). La section du CHANGELOG qui consigne sa ratification, sous sa ligne « - Décisions ratifiées avant la rédaction (plan du jalon … », porte une ligne, une seule :

```
- Comptes lus avant le plan (commit `abfdd58`) : 85 pull requests, délai médian 27 min, maximum 16,7 h ; 21 reprises, 30 commits de plus ; 133 points hors plan, médiane 8, lus sur 18 des 21 lignes ; 22 consignations, délai médian 2,1 h, maximum 51,5 h ; en attente : n° 109
```

- Le développeur la tire, avant de rédiger le plan, de `depot --jusqua <commit> --ligne`, au commit sur lequel le plan s'appuie, d'ordinaire la tête de la branche principale.
- `tools/verifier.mjs` la recalcule, par `controlerComptesDesPlans` : le commit est un ancêtre de celui qui écrit la ligne, ou de la branche courante tant qu'elle n'est pas commitée ; les comptes de l'historique et du CHANGELOG de ce commit donnent la même ligne, au caractère près.
- L'obligation part de la plus ancienne section qui cite ses comptes, celle du jalon J6b, sans effet rétroactif : chaque section de plan plus récente a la sienne ; une ligne de comptes sans plan dans sa section, ou deux dans la même, sont refusées.
- Sans historique Git, comme dans une copie du dépôt, rien ne se recalcule, et le vérificateur le signale sans échouer ; un clone superficiel, qui tronque l'historique, est refusé. La CI du vérificateur extrait l'historique entier.

## 5. Le contrat d'évolution, forme propre

`EVOLUTION.md` est la troisième forme propre du dépôt, depuis J6b (`EVOLUTION.md`, section 10.7 ; D13.INV-5).

- **Règles** : chaque règle normative est marquée en tête de sa ligne, `**EVn** :`, ou `**EVn** (sûreté) :` pour une règle de sûreté ; hors des blocs de code. La prose autour d'elles change librement, par une pull request que le développeur ratifie.
- **Version** : dans le titre, « # Principe d'évolution des structures, version X.Y.Z ». Son entrée, dans la section « Journal du contrat », dit « Règles : N, dont K de sûreté, empreinte `…` », l'empreinte SHA-256 des règles, de leur numéro, de leur marque et de leur texte : une règle ne change donc qu'avec une version nouvelle et son entrée.
- **Archives** : `archives/EVOLUTION-vX.Y.Z.md`, à la racine du dépôt, garde le texte de chaque version précédente, jamais édité ; une par version du journal.
- **Classement**, contre la dernière archive :

| Changement | Sens | L'entrée de la version cite |
|---|---|---|
| une règle ajoutée, sous un numéro neuf | renforcement | « Migration : » |
| une règle qui devient de sûreté, son texte inchangé | renforcement | « Migration : » |
| une règle retirée ou reformulée | relâchement | « Migration : », « Preuves : », son examen, `observatoire/examens/evolution-<version>.md`, et « Réponse à l'examen » si l'avis est défavorable |
| une règle de sûreté retirée, reformulée ou qui perd sa marque | refusé | — |
| un numéro déjà pris par une version antérieure | refusé | — |

Une règle reformulée compte comme un relâchement, même si elle renforce : c'est le sens prudent. Pour renforcer sans examen, on ajoute la règle plus forte sous un numéro neuf ; retirer l'ancienne reste un relâchement. L'examen suit le format `observatoire.examen/1`, d'objet `evolution`, avec la seule version du contrat (module `examens`).

`lireContrat` et `controlerContrat`, de l'outil, font ce contrôle ; `tools/verifier.mjs` les appelle et écrit le bilan : la version, les règles, celles de sûreté, et ce qui a changé depuis la version précédente.

## 6. Les refus de la CI

L'historique Git ne garde pas les refus de la CI, et l'observatoire ne se connecte à rien. Les refus entrent donc dans le dépôt lui-même : un export versionné, que chaque consignation dépose à jour (`EVOLUTION.md`, EV36 ; D13.INV-6).

### 6.1 L'export

`observatoire/ci/controles.json`, au format fermé `observatoire.ci/1` :

```json
{
  "format": "observatoire.ci/1",
  "depot": "FredGarcia/Agent2Prompt",
  "pullRequests": [
    { "pr": 14, "branche": "spec/exemple", "fusion": "<empreinte de son commit de fusion>", "commits": [
      { "sha": "<empreinte>", "controles": 12, "refus": ["recette (ubuntu-latest, Node 20)"] }
    ] }
  ]
}
```

- Une pull request par fusion, par numéro croissant ; ses commits dans l'ordre de la forge, le dernier étant sa tête à la fusion.
- `controles` : les contrôles conclus du commit, ignorés compris ; `refus` : les noms, triés, de ceux qui concluent `failure`, `startup_failure` ou `timed_out`. Ignoré, neutre ou annulé ne refusent pas.
- Une ligne par pull request, une par commit, sans date d'export : à relevé identique, l'export est identique, à l'octet près.

### 6.2 Le relevé et l'import

Le relevé se fait par l'outil du relevé, le seul de l'observatoire qui se connecte au réseau, au degré 2 de la règle « Local » (SKILL.md, section 8), depuis le clone, sous Linux, macOS ou Windows, avec `gh` installé et connecté :

```
node specs/observatoire/outils/releve-ci.mjs relever [--complet] [--depot <propriétaire/nom>]
```

- Il liste les pull requests fermées, puis, pour chaque fusionnée à relever, ses commits et les contrôles de chacun, par l'API REST de la forge, en lecture seule : `gh api`, une adresse relative au dépôt, sans champ, méthode ni corps. Il ne garde de chaque réponse que les champs que l'import lit, et n'ouvre ni le magasin, ni les projets.
- Par défaut, il ne relève que les pull requests fusionnées que l'export ne couvre pas, et les y ajoute par `ci importer --ajout`, sans toucher aux autres : une consignation coûte une dizaine d'appels. `--complet` relève tout et refait l'export, le même à l'octet près si la forge n'a pas changé ; il le faut après une relance d'un contrôle déjà relevé, et pour un premier export.
- Il écrit le relevé dans un dossier temporaire, lance `observatoire.mjs ci importer` dans un processus à part, puis efface le dossier. Le dépôt de la forge se lit dans l'export, ou se donne par `--depot`.
- `ci importer <relevé> [--ajout] [--sortie <fichier>]` lit le relevé, hors ligne, et écrit l'export à sa place dans le clone, ou dans le fichier de `--sortie`. Il refuse un relevé incomplet, un contrôle encore en cours, des pull requests de deux dépôts ; avec `--ajout`, un export d'un autre dépôt, ou une pull request qu'il couvre déjà ; dans tous ces cas, sans rien écrire.
- À chaque consignation, l'IA du dépôt lance `relever` après la fusion de la pull request qu'elle consigne, et commite l'export avec la ligne « Décisions ratifiées » ; la CI confronte les entrées ajoutées à la forge (section 6.4).

### 6.3 Ce qui se compte

`depot` lit l'export au commit lu, et compte, sur les pull requests que l'historique lu a fusionnées et que l'export couvre, consignations comprises :

- les commits contrôlés, refusés, et sans contrôle, poussés au milieu d'un lot ou d'avant la CI, ni refusés ni acceptés ;
- les pull requests refusées au moins une fois, et les fusions malgré un refus, celles dont la tête était refusée ;
- celles que l'export ne couvre pas encore, la consignation la plus récente toujours, et la pull request fusionnée depuis ;
- les contrôles qui refusent, du plus fréquent au plus rare.

La ligne qu'un plan cite (section 4) porte un segment de plus quand l'export existe au commit lu : « 7 commits refusés sur 120 contrôlés, dans 4 des 112 pull requests relevées ; fusion malgré un refus : n° 14 ». Sans export à ce commit, elle ne change pas : les lignes citées avant J6c se recalculent toujours à l'identique.

### 6.4 Ce que le vérificateur contrôle

`controlerExportCi`, que `tools/verifier.mjs` appelle :

- l'export existe, au format ;
- il couvre toute pull request dont le CHANGELOG consigne les décisions : une consignation qui oublie l'export échoue ;
- avec l'historique Git, il couvre chaque pull request fusionnée avant le commit qui l'écrit, ou avant la branche courante tant qu'il n'est pas commité ; chaque commit de fusion cité est dans l'historique de la branche courante, et chaque commit cité dans sa pull request, quand elle est fusionnée par un merge commit ;
- sans historique Git, la forme et les consignations seules ; un clone superficiel est refusé.

La fidélité à la forge, la CI la contrôle à part : sur chaque pull request qui change l'export, le workflow `fidelite-ci.yml`, avec le jeton de la CI en lecture seule (`contents`, `pull-requests`, `checks`), lance

```
node specs/observatoire/outils/releve-ci.mjs verifier --base <révision> [--depot <propriétaire/nom>]
```

qui refait le relevé des seules pull requests que l'export ajoute ou change depuis la branche de base, et nomme chaque écart : une pull request que la forge ne donne pas fusionnée, une branche, un commit de fusion, des commits, des contrôles ou des refus qui diffèrent. Il ne commite rien. Une entrée déjà déposée n'est plus relue ; un refus ne dit pas sa cause : une recette fragile ou un poste de la CI défaillant comptent comme un défaut du code.

### 6.5 L'état présent, en direct

Au degré 2 de la règle « Local », `depot --direct` montre aussi l'état présent de la forge, après ses comptes :

```
node specs/observatoire/outils/releve-ci.mjs direct [--depot <propriétaire/nom>] [--json]
```

- `depot --direct` lance cette commande dans un processus à part, et n'ouvre pas le magasin ; en JSON, l'état s'ajoute sous `direct`.
- L'état : les pull requests ouvertes, la tête de chacune, ses contrôles, ceux en cours et ceux qui la refusent ; les pull requests fusionnées que l'export ne couvre pas. Il est daté, marqué « en direct », et rien ne s'écrit.
- Ces chiffres ne se citent, ne se versionnent ni ne se comptent : `--direct` se refuse avec `--ligne` et avec `--jusqua`. La forge injoignable laisse les comptes, et la commande dit pourquoi.

## 7. Le bilan de la trajectoire

Le bilan du passage au troisième ordre, `docs/troisieme-ordre/bilan.md`, rassemble ce qui est prouvé, par quelles preuves, ce qui manque, et ce qu'a coûté la gouvernance (D13.INV-8). Il est figé : son en-tête nomme le jour et le commit où il se fige,

```
> Bilan figé le 2026-12-08, au commit `9d1eced`. …
```

et tout ce qu'il cite du dépôt se vérifie à ce commit, par `controlerBilan`, que `tools/verifier.mjs` appelle :

- **ses comptes** : une ligne, une seule, « - Comptes du dépôt (commit `<commit>`) : … », celle qu'écrit `depot --jusqua <commit> --ligne`, au même commit que l'en-tête ;
- **ses couplages** : le tableau `| Couplage | En bref | Preuves | Statut | Ce qui manque |`, une ligne par ligne du tableau de la section 10.8 d'`EVOLUTION.md` à ce commit, dans l'ordre ; les preuves, le statut et ce qui manque y sont repris mot pour mot, la boucle en bref, librement ;
- **ses jalons** : le tableau `| Jalon | Pull request | Fusion | Consignation | Hors plan | Apport |`, dans l'ordre de leur fusion ; chaque ligne nomme sa pull request, « n° N », et son commit de fusion, de sujet « Merge pull request #N from … », sa consignation et le sien, « n° M, `<commit>` », de branche `docs/ratification-N`, tous deux dans l'historique du commit figé, en premier parent ; ses points hors plan sont ceux que le CHANGELOG de ce commit dit ratifiés, « — » s'il ne dit pas leur nombre ; l'apport se rédige librement ;
- **ses décisions de trajectoire** : le tableau `| Décision | Objet | Choix ratifié | Consigné |` ; chaque ligne nomme une décision, `Rn`, et le lieu qui la consigne, « plan du jalon X » ou « pull request n° N », dont la ligne « Décisions ratifiées » du CHANGELOG, au commit figé, la marque, « (Rn) » ou « (…, Rn) » ; chaque décision que ces lignes marquent y figure ; l'objet et le choix se rédigent librement ;
- **ses choix contre la recommandation** : le tableau `| Plan du jalon | Décision | Choix du développeur |` ; chaque ligne nomme une décision d'un plan que la ligne de ce plan, au commit figé, marque « contre la recommandation » dans sa parenthèse, et chaque décision ainsi marquée y figure ; le choix se rédige librement.

Le commit figé est un ancêtre du commit qui écrit l'en-tête, ou de la branche courante tant qu'il n'est pas commité, et le bilan est daté au plus tôt du jour de ce commit. Rien de ce qui vient après ne change le bilan : un bilan nouveau se fige à un commit plus récent, et remplace le précédent, que l'historique garde. Le bilan ne cite rien d'un journal tenu hors du dépôt : une décision ou un choix que le CHANGELOG ne marque pas se consigne d'abord, par une pull request, avant d'entrer au bilan qui se fige après elle ; ses cellules libres résument sans rien citer d'autre. Sans historique Git, sa forme seule se vérifie, et le vérificateur le signale sans échouer ; un clone superficiel est refusé.

## 8. Le débit des jalons

Depuis la version 1.17.0, le débit de la ratification se règle (D13.INV-9 ; `EVOLUTION.md`, EV37). Une pull request de jalon, celle dont les lignes ajoutées au CHANGELOG portent un plan ratifié, déclare dans sa section ses points hors plan, sous son plan :

```
- Points hors plan : sept, à ratifier par la fusion.
```

Elle porte au plus :

| Plafond | Ce qu'il compte |
|---|---|
| 10 points hors plan | le nombre que la section déclare, en lettres ou en chiffres ; sa consignation en ratifie le même, qu'elle dit |
| 2 000 lignes relisibles | les lignes ajoutées et retirées de son diff, du point où elle quitte sa base à sa tête, hors des fichiers dont un chemin passe par `transmissions/` ou `archives/`, de `glossaire.md`, de l'export de la CI et des fichiers binaires |

Au-delà, elle se scinde, ou son plan se révise et se ratifie avant la fusion, et sa section le dit, « - Plan révisé avant la fusion : … ».

- `tools/verifier.mjs --base <révision>`, que la CI de chaque pull request lance avec sa base, appelle `controlerPullRequest` : une pull request de jalon sans déclaration, ou au-delà sans plan révisé, est refusée avant la fusion ; une fusion malgré ce refus se lit dans l'export de la CI (section 6). Sans `--base`, rien n'est contrôlé ; seuls les commits comptent, pas l'arbre de travail.
- `controlerPlafonds`, à chaque vérification : une section qui déclare consigne un plan ratifié et déclare une fois ; sa consignation, dès qu'elle existe, ratifie le même nombre.
- Une pull request sans plan dans ses lignes, consignation, correctif ou documentation, n'a pas de plafond.
- Dès qu'une section déclare, la commande `depot` et la ligne qu'un plan cite nomment les pull requests de jalon déclarées et consignées au-delà du plafond, par leurs points ratifiés ou les lignes relisibles de leur fusion, plan révisé ou non : « au-delà du plafond : n° 140 (plan révisé) », ou « aucune ». Avant toute déclaration, elles ne changent pas, et les plans d'avant se recalculent à l'identique.
- Le plafond ne mesure ni la difficulté d'un jalon ni la qualité de sa relecture : il borne ce que le développeur ratifie d'un coup, seul sujet qui ratifie.

## 9. Les correctifs de références

Depuis la version 1.18.0, une version qui ne fait que suivre ce qu'elle cite se dit et se prouve (D13.INV-10 ; `EVOLUTION.md`, EV38). Quand un skill référencé change de version, ceux qui le citent montent leur référence, et se republient (EV21) : c'est la cascade. Du 23 novembre au 13 décembre 2026, 26 des 118 versions publiées n'ont rien changé d'autre ; le relecteur les relisait pourtant comme les autres.

Une telle version commence son entrée de journal par « correctif de références », et la section du CHANGELOG de sa pull request la nomme :

```
- Cascade : generateur-skill-ticket 1.9.1, scenario-playwright 1.8.1.
```

| Ce qui peut changer | Ce qui ne le peut pas |
|---|---|
| sa version, partout où elle se lit ; les versions qu'elle monte, de ses références et de ses fichiers partagés ; les empreintes sha256 ; son entrée de journal, et, quand son journal vit à part, celle de la version précédente, que son point d'entrée ne garde plus ; l'archive de sa version précédente et sa ligne aux `previousVersions` | toute autre ligne, ajoutée, retirée ou changée ; une autre version ; un fichier ajouté, retiré ou binaire changé, dont un journal qui passe à part |

- `tools/verifier.mjs --base <révision>`, dans la CI de chaque pull request, appelle `certifierCascades` : chaque version que la pull request publie, dont le manifeste change de version, se compare, fichier par fichier de sa spécification, outils et exemples compris, à son état au point où la pull request quitte sa base. Une version certifiée se dit correctif de références, une version qui s'en dit est certifiée, et les lignes « Cascade » de la pull request les nomment toutes, et elles seules ; sinon, refus. Le relecteur peut alors s'en tenir à la ligne du vérificateur.
- `controlerCascades`, à chaque vérification : une section nomme ses correctifs en une ligne, « skill X.Y.Z » séparés par des virgules, et chacun a son entrée au journal de son skill, ainsi marquée. Depuis 1.18.1, le journal se lit là où il vit : dans le fichier que déclare le manifeste, `journal`, quand le skill l'a passé à part, son point d'entrée n'en gardant que l'entrée de sa version (`EVOLUTION.md`, section 7) ; sinon dans le point d'entrée.
- Dès qu'une section en nomme, la commande `depot` et la ligne qu'un plan cite comptent les correctifs de références nommés : « correctifs de références : 2 ». Avant, elles ne changent pas, et les plans d'avant se recalculent à l'identique.
- Une version qui change autre chose, même peu, reste une version ordinaire, relue comme telle : le générateur de skills de ticket, dont les rapports de contexte d'exemple mesurent l'orchestrateur, ne se certifie pas quand celui-ci grandit.
- La certification n'évite aucune cascade : elle la rend visible et sûre. Publier une fois par série de jalons un skill très référencé reste une pratique, que le développeur décide au plan ; la ligne des comptes en montre le coût.

## 10. Recette

| Invariant | Tests |
|---|---|
| D13.INV-1 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : la commande depot rend ses comptes en six lignes, ou en JSON, sur l'historique seul ; une date mal formée est refusée, un clone superficiel signalé » |
| D13.INV-2 | `tests/observatoire.test.mjs` : « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » ; « D13 : depuis une date, seules comptent les pull requests fusionnées ce jour-là ou après ; une consignation compte pour celle qu'elle consigne, et la dernière sans consignation est en attente » |
| D13.INV-3 | `tests/observatoire.test.mjs` : « D13 : un nombre de points hors plan que sa ligne ne dit pas reste inconnu, hors des comptes ; les refus de la CI sont non mesurés » ; « D13 : le dépôt s'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire » |
| D13.INV-4 | `tests/observatoire.test.mjs` : « D13 : jusqu'à un commit, les comptes sont ceux de son historique et de son CHANGELOG, et --ligne les écrit en une ligne, celle qu'un plan cite » ; « D13 : chaque plan cite les comptes lus avant lui, recalculés à l'identique au commit cité, un ancêtre de la ligne ; sans effet rétroactif ; sans historique, rien ne se recalcule » |
| D13.INV-5 | `tests/observatoire.test.mjs` : « D13 : le contrat d'évolution se lit dans son texte, version, règles et journal, et ses règles ne changent qu'avec une version nouvelle » ; « D13 : contre son archive, une règle ajoutée renforce le contrat, une règle retirée ou reformulée le relâche, avec son examen d'objet evolution ; une règle de sûreté ne s'affaiblit jamais, un numéro ne se reprend pas » |
| D13.INV-6 | `tests/observatoire.test.mjs` : « D13 : un relevé de la forge se traduit hors ligne en export observatoire.ci/1, déterministe ; un relevé incomplet, un contrôle en cours ou deux dépôts sont refusés » ; « D13 : l'export au commit lu donne les refus de la CI, par pull request et au résumé, et un segment de la ligne ; sans export, non mesurés, la ligne inchangée » ; « D13 : l'export couvre chaque pull request consignée et chaque fusion d'avant le commit qui l'écrit, ses commits dans l'historique (EV36) » |
| D13.INV-7 | `tests/releve-ci.test.mjs` : « D13 : le relevé de la forge refait l'export en entier, puis n'ajoute que les pull requests fusionnées qu'il ne couvre pas ; le même export, à l'octet près » ; « D13 : le client de la forge n'appelle que gh api, une adresse relative au dépôt, sans champ, méthode ni corps » ; « D13 : verifier refait le relevé des pull requests que l'export ajoute ou change depuis une révision, et les compare, entrée par entrée ; un écart est nommé » ; « D13 : l'état présent de la forge, ses pull requests ouvertes et leurs contrôles, et les fusionnées que l'export ne couvre pas, ne s'écrit nulle part » ; `tests/observatoire.test.mjs` : « D13 : ci importer --ajout complète l'export des pull requests d'un relevé, sans toucher aux autres ; un autre dépôt ou une pull request déjà présente sont refusés » ; « D13 : depot --direct montre l'état présent de la forge, par releve-ci.mjs dans un processus à part, marqué en direct, ni cité ni lu à un commit passé » ; `tests/specification.test.mjs` : « spécification : la règle « Local », au degré 2 : un seul outil au réseau, releve-ci.mjs, en lecture seule, sans le magasin ; observatoire.mjs ne le lance que pour depot --direct » |
| D13.INV-8 | `tests/observatoire.test.mjs` : « D13 : le bilan de la trajectoire, figé à un commit, s'y vérifie : ses comptes, les couplages de la section 10.8, les fusions de ses jalons et de leurs consignations, dans l'ordre, avec leurs points hors plan, ses décisions et ses choix contre la recommandation, tous ceux que le CHANGELOG marque ; altéré, il est refusé » ; « D13 : sans bilan, rien n'est exigé ; sans historique Git, sa forme seule se vérifie ; un commit qui n'est pas un ancêtre de celui qui l'écrit, et un clone superficiel, sont refusés » |
| D13.INV-9 | `tests/observatoire.test.mjs` : « D13 : une pull request de jalon se contrôle contre sa base : ses points hors plan déclarés, ses lignes relisibles hors des fichiers générés et archivés ; au-delà du plafond, un plan révisé avant la fusion ; sans déclaration, refusée » ; « D13 : la consignation d'une section qui déclare ses points hors plan en ratifie le même nombre ; la ligne des comptes nomme alors les pull requests de jalon au-delà du plafond, sinon elle ne change pas » |
| D13.INV-10 | `tests/observatoire.test.mjs` : « D13 : un correctif de références se certifie contre la base de sa pull request : ses fichiers ne changent que par sa version, par celles qu'il monte et par des empreintes ; son journal le dit et sa section le nomme ; sinon, refusé » ; « D13 : le CHANGELOG nomme les correctifs de références en une ligne par section, chacun marqué au journal de son skill ; la ligne des comptes les compte dès qu'une section en nomme, sinon elle ne change pas » ; « D13 : le journal d'un skill vit à part, son point d'entrée n'en gardant que l'entrée de sa version : un correctif de références s'y certifie, ses versions nommées s'y lisent ; y passer par un correctif de références est refusé » |
<<<FIN modules/depot/SKILL.md>>>

<<<FICHIER modules/campagnes/SKILL.md>>>
---
name: campagnes
description: Confrontation des campagnes de mesure de l'orchestrateur (D14) : campagnes closes, sorties de leur instance d'un bloc, avec la version de la méthode évaluée, les tickets évalués, le verdict et les paires évaluées de Q et de R ; un verdict non observé ou contraire fait un candidat « valeur », un par indicateur, à l'orchestrateur, dès une instance ; refusée, une proposition « valeur » ne revient qu'avec une campagne nouvelle. À lire pour lire les campagnes que rend confronter, et les propositions qui en partent.
dimensions: [D14]
status: active
---

# Module `campagnes` (D14)

Le deuxième couplage du troisième ordre relie la description à la pratique (`EVOLUTION.md`, section 10.3). La méthode C7E annonce une valeur, la qualité et la maîtrise des risques ; sa campagne de mesure la confronte à la pratique, sur des paires de tickets comparables, l'un traité avec la méthode, l'autre sans, évalués par un évaluateur indépendant (`orchestrateur-c7e`, D9). Depuis la version 1.8.0, une campagne close sort de son instance, d'un bloc, par l'export de l'orchestrateur (`orchestrateur-c7e`, D12 ; socle d'observation, section 6.9) : l'observatoire la confronte, et un verdict sans effet observé remonte en proposition à l'orchestrateur, dont la campagne suivante dira l'effet.

## 1. Enveloppes d'une campagne

- Une **évaluation** est une observation `OC2` de son évaluateur, au sujet `evaluateur` et au niveau `humain` pour une personne, au sujet `observateur-externe` et au niveau `N3` pour un modèle ; sa nature est la condition du ticket, `avec` ou `sans` la méthode ; sa mesure, `milliemes`, l'indicateur de 0 à 1000 ; une par indicateur défini.
- Un **verdict** est une observation `OC2`, `N2`, de l'orchestrateur, de nature `observe`, `non-observe`, `contraire` ou `indecidable` ; sa mesure, `paires-evaluees`, les paires où l'indicateur est défini des deux côtés ; sa cible, `specification` ; un par indicateur.
- Le motif dit l'indicateur, `valeur-q` pour Q, `valeur-r` pour R. Toutes portent l'orchestrateur à la version de la méthode évaluée, et l'ancre de leur campagne, de nature `campagne`, par l'empreinte salée de son nom. Sans profondeur ni invariant, elles ne font ni retour, ni récurrence (module `confrontation`), ni écart (module `systemes`).

## 2. Rubrique `campagnes`

Pour chaque instance et chaque campagne, `confronter` rend, dans sa rubrique `campagnes` :

| Champ | Ce qu'il dit |
|---|---|
| `instance`, `campagne` | les références tronquées de l'instance et de la campagne, huit caractères chacune |
| `methode` | la version de la méthode évaluée |
| `evaluations` | les tickets évalués |
| `Q`, `R` | le verdict de l'indicateur et ses paires évaluées, ou `null` faute de verdict |

La ligne de commande écrit chaque verdict en toutes lettres : effet observé, non observé, contraire, ou indécidable.

## 3. Candidat et proposition « valeur »

- Un verdict non observé ou contraire fait un candidat de la sorte `valeur`, système `orchestrateur-c7e`, motif celui de l'indicateur, versions celles des méthodes évaluées, dès une instance : un par indicateur, Q et R se corrigeant séparément (D14.INV-1). Un verdict observé n'en fait pas, ni un verdict indécidable, qui ne dit rien.
- La proposition s'écrit `AAAA-MM-JJ-orchestrateur-c7e-valeur-q.md`, sans profondeur ni invariant (module `propositions`). Son corps cite ses verdicts, par leur référence tronquée, leur nature, leurs paires évaluées et la version de la méthode, et rappelle que la valeur annoncée reste une hypothèse (`orchestrateur-c7e:D7.INV-1`) : ce qui change est la part de la méthode que la campagne n'a pas vue agir, ou rien, si la ratification refuse la proposition.
- Refusée, une proposition « valeur » ne revient qu'avec une campagne nouvelle, son verdict absent des références de la refusée : une instance suffisant à proposer, c'est une campagne de plus qui apporte une preuve nouvelle.
- L'effet d'une proposition « valeur » ratifiée se lit dans le premier verdict décisif d'une campagne close sur une version qui la porte (module `suivi`, D5.INV-2).

## 4. Limites

- La campagne se joue sur le poste, sur de vrais tickets ; le dépôt prouve cette boucle sur des campagnes d'épreuve.
- Une proposition « valeur » part d'une seule instance, donc d'un seul jeu de tickets.
- Le modèle d'un évaluateur se déclare sans se prouver, et ne sort pas de son instance.
- Les signaux du binôme proposent à part, par leurs seuils, à Agent2Dev (module `signaux`) : une campagne ne les lit pas.

## 5. Recette

| Invariant | Tests |
|---|---|
| D14.INV-1 | `tests/observatoire.test.mjs` : « D14 : une campagne close, exportée par l'orchestrateur, se confronte : version évaluée, tickets évalués, verdicts ; un verdict sans effet observé fait un candidat valeur par indicateur » ; « D14 : une proposition valeur suit le format, à l'orchestrateur ; refusée, elle ne revient qu'avec une campagne nouvelle » |
<<<FIN modules/campagnes/SKILL.md>>>

---

# Table d'intégrité (sha256)

Format compatible `sha256sum -c`, à exécuter depuis le dossier où les fichiers ont été matérialisés.

    f5a72ffd81e1b68769ba48cad2fad08326e743cdc6ffdda3edf286511b157e6c  manifest.json
    edcf88798c9ad4d13029e65ec3305ee3d79385ac3d84fffc0c1bf8d1236a271a  SKILL.md
    d084aecdac38466bbeb0472de47886bdd6d45920339f41a8ca1bb29378eadb53  JOURNAL.md
    f82527743c14aa1eeaa4c567d53ac7ae1c8eea59fa9cc34d041fe1c2e02542ed  socle-observation/SKILL.md
    b5ef49de42d85285b69093f8ddcfb9ddca71a21b7d90cd850612583c58e4248f  modules/depot-tickets/SKILL.md
    2416383586cf49e2ec80c07666db1dcf929820f6995ac731017e64096b2b1a32  modules/export-binome/SKILL.md
    df9f50be64b0fd0ce7b7825957283b0565a5fcd11cd58f7f813669b147770dd5  modules/releve/SKILL.md
    a35e9dad7301e499237b79a902c331160438f9db753893ec3fa4d17d1b077e9d  modules/confrontation/SKILL.md
    de057cc6ee220d28647f9116c37c7d2a5fe98ef24553776ebc3a45d7dd808534  modules/systemes/SKILL.md
    f4932bf2d5aa7de07e58ca2fb9e184c38826fe79baa815d7c310edce0e1181ae  modules/acceptable/SKILL.md
    96400fc8757909393735b869304337ca432c1827822e38c675534bdf0352d632  modules/kits/SKILL.md
    757b0a18c8e01145a713d0220f46e8ecc5bc9c9bdb99f2520dc87a91d6dfea23  modules/signaux/SKILL.md
    b146cb0a61a88e0fefb8c79ad88e6e089bf77ff92f2e05313bccf5f45fd1e0d7  modules/revisions/SKILL.md
    0eccad4cd9b9c184a577504fd9dd4cd47ba0286513cfe2032fd8cde0d11d89bc  modules/etat/SKILL.md
    9aca9cf37a1d30a843d459ce29b0b4aa720082652860997dd1c672158e67565c  modules/propositions/SKILL.md
    5a30318961f797b9045e8c0bab8851e0d76bdd5dfe0f4a78a50a36f18e63a6f5  modules/examens/SKILL.md
    6fd5dd55063fcd476a065dad85f4b5f58bb25297b738b70d8972ca3478914599  modules/suivi/SKILL.md
    33e9fe95e48493e720d96920cc7da7cf52a39fda255700ee58c6fb7331d7f58f  modules/depot/SKILL.md
    53fdefc288d5f59ffdee912715777b98e8a8207c1127e5983c2c58943ba96e05  modules/campagnes/SKILL.md
