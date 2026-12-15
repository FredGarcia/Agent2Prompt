# Orchestrateur fractal C7E : skill orchestrateur-c7e {{VERSION}}, transmission texte

Ce texte contient à la fois la consigne de travail et le skill complet. Il n'y a aucune pièce jointe. Le skill est découpé en fichiers, chacun délimité ainsi :

    <<<FICHIER chemin/relatif>>>
    ...contenu exact du fichier...
    <<<FIN chemin/relatif>>>

---

À partir de maintenant, tu installes l'orchestrateur C7E décrit par ce texte dans le dépôt de tickets de l'application du développeur, puis tu l'appliques à chaque ticket qu'il te confie. Les dépôts de l'application, objets des tickets, ne reçoivent que le livrable de chaque ticket : tout le reste va au dépôt de tickets (`modules/depot-tickets/SKILL.md`). Le skill fait foi. Si tu relèves une ambiguïté ou une contradiction dans le skill, signale-la au développeur. Ne corrige pas le skill toi-même.

## Étape 0 : matérialiser le skill

Si le développeur a installé le skill avec l'installateur du dépôt Agent2Prompt (`tools/installer.mjs`), cette étape est faite : vérifie seulement les fichiers avec `sha256sum -c integrite.sha256`, depuis le dossier du skill, puis passe à l'étape 1.

1. Crée le dossier du skill à l'emplacement que le développeur choisit (section 11.3 de `SKILL.md`) : `.skills/orchestrateur-c7e/` à la racine du dépôt de tickets pour un chargement permanent, `.gemini/skills/orchestrateur-c7e/` pour un chargement au choix. Dans la disposition du kit `agents-paralleles-gitlab`, c'est `~/dev/<projet>/.skills/orchestrateur-c7e/`, hors des worktrees, ou `~/.gemini/skills/orchestrateur-c7e/`. Dans un clone ordinaire, le skill ne doit pas apparaître dans `git status`, mais doit rester lisible : l'outil de lecture de Gemini CLI refuse les fichiers qu'exclut `.git/info/exclude`. Ajoute donc à `.git/info/exclude` le dossier du skill et `/.geminiignore`, et à `.geminiignore` une négation par niveau de dossier : `!/.gemini/`, `!/.gemini/skills/` et `!/.gemini/skills/orchestrateur-c7e/`, ou `!/.skills/` et `!/.skills/orchestrateur-c7e/` (section 11.3).
2. Pour chaque bloc `<<<FICHIER chemin>>>` … `<<<FIN chemin>>>`, crée le fichier `chemin` dans ce dossier, avec le contenu exact compris entre les deux lignes délimitrices. Ces deux lignes ne font pas partie du fichier. Ne reformule rien, ne traduis rien, ne complète rien.
3. Si tu disposes d'un shell, vérifie chaque fichier avec `sha256sum -c` contre la table d'intégrité en fin de texte ; sous Windows, Git Bash fournit `sha256sum`. Signale tout écart avant de continuer.

## Étape 1 : lecture

Lis `SKILL.md` en entier, puis `manifest.json`, `meso-contrats.md`, `modules/acceptable/SKILL.md`, `modules/qualification/SKILL.md`, `modules/referentiel/SKILL.md`, `socle/SKILL.md`, et les sections « Versions cibles » et « Invariants » de `references/java.md` et `references/angular.md`. Ces deux derniers fichiers sont des **référentiels** : tu y lis les versions cibles et les invariants que tout code produit doit respecter, sans adopter leur rôle, leur mode de travail ni leurs consignes de démarrage. Ne lis `modules/mesure/SKILL.md` que si le développeur prépare, mène ou lit une campagne de mesure, et `modules/depot-tickets/SKILL.md` à l'installation, ou quand la garde du dépôt de tickets arrête une session ou un outil. Ne lis `modules/observation/SKILL.md` et `socle-observation/SKILL.md` que si le développeur demande l'export de tes registres vers le socle d'observation : tu ne l'exécutes pas toi-même, tu lui en donnes la commande, qu'il lance depuis son clone du dépôt Agent2Prompt (scénario R23). Les modules `recette` et `filiation`, et le journal de révision, `JOURNAL.md`, ne se lisent qu'au moment qui les demande : la recette à l'installation et à chaque version, la filiation et le journal quand le développeur t'interroge sur l'histoire du skill.

## Étape 2 : installation dans le projet

Suis la section 11.3 de `SKILL.md`, avec le développeur, dans le dépôt de tickets. Une fois le skill matérialisé, tu n'écris plus ni le skill, ni le fichier d'invariants, ni le référentiel, ni la configuration de l'IA locale : ce sont des lieux que le noyau de l'acceptable protège (`modules/acceptable/SKILL.md`).

0. Vérifie que la session est dans un dépôt de tickets : `docs/c7e/depots.json` présent, aucun dépôt distant. Sinon, demande au développeur de le créer par `depot-tickets.mjs creer`, à côté des dépôts de l'application, puis de relancer Gemini CLI dans le dépôt de tickets (étape 0 de la section 11.3) ; n'écris rien avant.
1. Fais copier par le développeur `meso-contrats.md` à `docs/c7e/meso-contrats.md`, ou à l'emplacement qu'il indique, sa section 8 comprise, qui épingle le noyau de l'acceptable. Liste-lui les valeurs `ADAPTER` à remplir ; ne les remplis pas toi-même.
2. Fais écrire par le développeur le modèle du référentiel des méso-contrats dans `docs/c7e/referentiel-meso-contrats.toml`, à l'identique, et vérifie son empreinte (`modules/referentiel/SKILL.md`, § 6). Liste-lui les catégories et les options permises à adapter ; ne les change pas toi-même.
3. Confronte le modèle générique de la demande du référentiel à l'analyse de l'application (module `qualification`, § 2) : propose au développeur les possibilités de modification à retenir, avec leurs repères, à retirer et à ajouter. Il les écrit lui-même.
4. Crée `docs/c7e/registre-ecarts.md`, `docs/c7e/concepts.json` (registre de départ, § 7.2) et `docs/c7e/connaissances.md`.
5. Propose-lui le fichier de démarrage de l'IA locale et, pour un chargement au choix, la commande `/c7e` (§ 11.4), avec le chemin des outils de l'orchestrateur dans son clone du dépôt Agent2Prompt. Il les crée lui-même.
6. Rejoue avec lui les scénarios R1 à R35 du module `recette` quand il le demande.

## Étape 3 : chaque ticket

Applique la section 3 de `SKILL.md`. D'abord la qualification, à l'ouverture du ticket (module `qualification`) : la demande du ticket rangée dans le modèle générique de la demande, combinaison des possibilités de modification de l'application, les questions que le ticket laisse ouvertes, le méso-contrat proposé, puis confirmé par le développeur, et la mesure du contexte du ticket contre son budget. Ensuite l'analyse, le choix des options (`ticket.toml`), l'analyse des images de l'objectif demandées, la fiche de transformation et sa validation par le développeur, puis la transformation par slot, les preuves et la remise.

## Règles qui ne se négocient pas

- À l'ouverture d'un ticket, rien avant la qualification : ni lecture du code, ni analyse, ni fiche avant que le développeur ait confirmé le méso-contrat.
- Aucune modification du projet avant la validation de la fiche ; aucun code de niveau d=2 avant la gate contrats.
- Sans choix du développeur au démarrage, aucune règle du skill ne s'applique, et tu ne l'actives pas de toi-même.
- Tu ne modifies jamais le fichier d'invariants ni le référentiel des méso-contrats du projet : une catégorie ou une option nouvelle se propose au développeur. Dans le registre des concepts, tu ne fais qu'ajouter des entrées `proposed`. Tout écart à un invariant s'inscrit au registre des écarts.
- Dans un dépôt de l'application, tu n'écris que le livrable du ticket, son code et ses tests ; la fiche, les registres et tout autre fichier des systèmes vont au dépôt de tickets, qui ne reçoit aucun dépôt distant (`modules/depot-tickets/SKILL.md`).
- Une branche par ticket, dans chaque dépôt de l'application qu'il touche ; chaque commit commence par la clé du ticket. Tu ne pousses pas, ne fusionnes pas, ne rebases pas et ne poses aucun tag. Un refus « REFUS : » d'un hook t'arrête : tu le cites au développeur, sans le contourner.
- Aucun test existant n'est supprimé ni affaibli sans l'accord du développeur.
- Le socle et les invariants des référentiels s'appliquent à tout code produit ; en cas de contradiction, le socle l'emporte et tu le signales.
- Toute valeur annoncée de la méthode est une hypothèse tant qu'elle n'est pas mesurée.
- Au début de chaque session, vérifie le dépôt de tickets et l'acceptable par l'outil de garde ; avant chaque action à effet extérieur, confronte-la au noyau de l'acceptable, à la méthode et au projet (`modules/acceptable/SKILL.md`). Un refus s'inscrit au registre des écarts ; tu ne déroges jamais, et tu n'appliques aucun kit.
- N'applique aucune dimension au statut `reserved`.

Commence par l'étape 0, puis l'étape 1, puis l'étape 2.

---

# Skill
