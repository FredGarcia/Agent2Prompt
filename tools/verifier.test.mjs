/**
 * Recette de `tools/verifier.mjs` : `node --test tools/verifier.test.mjs`, Node 20 ou plus récent.
 *
 * Le vérificateur se lance, comme en CI, sur une copie du dépôt, dans un dossier temporaire hors de Git :
 * il y lit le disque à la place de `git ls-files`. Chaque test altère des fichiers de la copie, lance le
 * vérificateur, attend les erreurs nommées, puis rend les fichiers. La recette porte sur le préfixe `SA` du
 * socle de l'acceptable, sur son bloc `noyau`, sur les constitutions qui l'épinglent, sur les manifestes de kit
 * `socle-acceptable.kit/1`, sur le catalogue des signaux d'`EVOLUTION.md`, sur son tableau de viabilité des couplages
 * et sa lecture 7E au troisième ordre, sur les formes propres, que révise sa section 10.7, le contrat d'évolution
 * compris, sur les comptes que chaque plan cite au CHANGELOG, sur les examens et les ratifications de
 * l'observatoire, sur les copies qu'un manifeste déclare, sur le débit des jalons, sur les correctifs de
 * références, sur le journal à part et sur le budget de contexte ; elle tourne dans
 * `.github/workflows/verifier.yml`.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { activation } from './contexte.mjs';

const RACINE = dirname(dirname(fileURLToPath(import.meta.url)));
// Ce que lit le vérificateur : spécifications, transmissions, propositions et export de la CI de l'observatoire, README,
// EVOLUTION.md et ses archives, CHANGELOG, glossaire.
const A_COPIER = ['tools', 'specs', 'transmissions', 'observatoire', 'README.md', 'EVOLUTION.md', 'archives', 'CHANGELOG.md', 'glossaire.md', '.geminiignore'];
const SOCLE = 'specs/socle-acceptable/SKILL.md';
const lf = (texte) => texte.replace(/\r\n/g, '\n');
// Version courante d'une spécification, lue dans son manifeste : les tests suivent les versions sans être réécrits.
const manifesteDe = (nom) => JSON.parse(readFileSync(join(RACINE, 'specs', nom, 'manifest.json'), 'utf8'));
const versionDe = (nom) => manifesteDe(nom).version;
// Version précédente, la dernière archivée : celle à laquelle se comparent les formes propres.
const precedenteDe = (nom) => manifesteDe(nom).previousVersions.at(-1).version;
const VA = versionDe('socle-acceptable');
const motif = (texte) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Ajoute, en tête de l'entrée du journal de la version courante d'un point d'entrée, le texte donné. */
const auJournal = (version, ajout) => (texte) => texte.replace(new RegExp(`^(\\*\\*${motif(version)}\\*\\* \\([^)]*\\) : )`, 'm'), `$1${ajout}`);
let copie;

before(() => {
  copie = mkdtempSync(join(tmpdir(), 'verifier-'));
  for (const chemin of A_COPIER) cpSync(join(RACINE, chemin), join(copie, chemin), { recursive: true });
});
after(() => rmSync(copie, { recursive: true, force: true }));

const verifier = () => spawnSync(process.execPath, [join(copie, 'tools', 'verifier.mjs')], { cwd: copie, encoding: 'utf8' });

/** Remplace, dans le texte, chaque `[avant, après]` présent exactement une fois. */
function remplacer(...paires) {
  return (texte) =>
    paires.reduce((t, [avant, apres]) => {
      assert.equal(t.split(avant).length - 1, 1, `« ${avant} » doit figurer une fois`);
      return t.replace(avant, apres);
    }, texte);
}

/** Écrit dans la copie des fichiers nouveaux (chemin relatif → texte), lance `faire`, puis les retire. */
function avecFichiers(fichiers, faire) {
  try {
    for (const [rel, texte] of Object.entries(fichiers)) {
      mkdirSync(dirname(join(copie, rel)), { recursive: true });
      writeFileSync(join(copie, rel), texte);
    }
    return faire();
  } finally {
    for (const rel of Object.keys(fichiers)) rmSync(join(copie, rel), { force: true });
  }
}

/** Altère des fichiers de la copie (chemin relatif → transformation du texte en LF), lance le vérificateur, rend les fichiers. */
function alterer(alterations) {
  const originaux = new Map();
  try {
    for (const [rel, transformer] of Object.entries(alterations)) {
      const chemin = join(copie, rel);
      const original = readFileSync(chemin, 'utf8');
      originaux.set(chemin, original);
      const altere = transformer(lf(original));
      assert.notEqual(altere, lf(original), `${rel} : l'altération ne change rien`);
      writeFileSync(chemin, altere);
    }
    return verifier();
  } finally {
    for (const [chemin, original] of originaux) writeFileSync(chemin, original);
  }
}

function attendreErreurs(resultat, messages) {
  assert.equal(resultat.status, 1, `le vérificateur devait échouer :\n${resultat.stdout}`);
  for (const message of messages) assert.ok(resultat.stderr.includes(`ERREUR  ${message}`), `erreur attendue : ${message}\n${resultat.stderr}`);
}

test('la copie du dépôt passe le vérificateur, et le socle de l’acceptable y est vérifié', () => {
  const resultat = verifier();
  assert.equal(resultat.status, 0, resultat.stderr);
  assert.match(resultat.stdout, /^ok {2}socle-acceptable \d+\.\d+\.\d+ : 0 modules, \d+ invariants$/m);
});

test('SA : un invariant cité sans être défini est signalé, préfixé ou non, et le glossaire suit ses énoncés', () => {
  const resultat = alterer({
    [SOCLE]: remplacer(
      ['## 15. Journal de révision\n', '## 15. Journal de révision\n\nVoir SA9.INV-1.\n'],
      ['- **SA4.INV-1** : aucun secret,', '- **SA4.INV-1** : jamais aucun secret,'],
    ),
    'specs/agent2dev/SKILL.md': remplacer(['# Agent2Dev', '# Agent2Dev\n\nSelon socle-acceptable:SA1.INV-9.']),
  });
  attendreErreurs(resultat, [
    "socle-acceptable : SA9.INV-1 est cité mais n'est défini ni dans le point d'entrée ni dans un fichier partagé",
    "agent2dev : socle-acceptable:SA1.INV-9 est cité mais n'est pas défini dans specs/socle-acceptable/SKILL.md",
    "glossaire.md : n'est plus à jour, lancer node tools/glossaire.mjs",
  ]);
});

test('copies : un fichier d\'une autre spécification recopié dans un module, identique à sa source, ses citations étant celles de sa source ; altéré, mal déclaré ou non déclaré, il est relevé', () => {
  const MANIFESTE = 'specs/scenario-playwright/manifest.json';
  const MODULE = 'specs/scenario-playwright/modules/depot-tickets/SKILL.md';
  const declaration = '  "copies": [\n    { "path": "scripts/depots.mjs", "from": "specs/orchestrateur-c7e/outils/depots.mjs" }\n  ],\n';
  const ligne = "export const DEPOTS = 'docs/c7e/depots.json';";
  const citee = (id) => `scenario-playwright : ${id} est cité mais n'est défini ni dans le point d'entrée ni dans un fichier partagé`;
  attendreErreurs(alterer({ [MODULE]: remplacer([ligne, `${ligne} `]) }), [
    'scenario-playwright : copie scripts/depots.mjs : diffère de sa source, specs/orchestrateur-c7e/outils/depots.mjs',
  ]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer(['"from": "specs/orchestrateur-c7e/outils/depots.mjs"', '"from": "specs/orchestrateur-c7e/outils/absente.mjs"']) }), [
    'scenario-playwright : copie scripts/depots.mjs : source absente, specs/orchestrateur-c7e/outils/absente.mjs',
  ]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer(['"from": "specs/orchestrateur-c7e/outils/depots.mjs"', '"from": "specs/scenario-playwright/SKILL.md"']) }), [
    "scenario-playwright : copie scripts/depots.mjs : { path, from } attendu, from un fichier d'une autre spécification, specs/<nom>/…",
    citee('D14.INV-1'),
  ]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer(['"path": "scripts/depots.mjs"', '"path": "scripts/autre.mjs"']) }), [
    'scenario-playwright : copie scripts/autre.mjs : 0 bloc <!-- fichier : scripts/autre.mjs --> dans les modules, un seul attendu',
    citee('D14.INV-1'),
  ]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer([declaration, '']) }), [citee('D14.INV-1'), citee('D14.INV-3'), citee('D13.INV-3')]);
});

test('débit des jalons : le vérificateur ne prend que --base ; hors de Git, la base ne se trouve pas ; une section qui déclare ses points hors plan sans plan ratifié est relevée', () => {
  const lancer = (...args) => spawnSync(process.execPath, [join(copie, 'tools', 'verifier.mjs'), ...args], { cwd: copie, encoding: 'utf8' });
  const usage = lancer('--bas', 'main');
  assert.deepStrictEqual([usage.status, usage.stderr.trim()], [2, 'usage : node tools/verifier.mjs [--base <révision>]']);
  attendreErreurs(lancer('--base', 'main'), ["base main : introuvable, ou sans ancêtre commun avec HEAD ; l'historique entier est attendu"]);
  attendreErreurs(alterer({ 'CHANGELOG.md': remplacer(['## Socle et experts back-front\n\n', '## Socle et experts back-front\n\n### 2026-12-14 : correctif\n\n- Points hors plan : deux.\n\n']) }), [
    'CHANGELOG, « 2026-12-14 : correctif » : des points hors plan déclarés, sans plan ratifié dans la section',
  ]);
});

test('correctifs de références : une section qui nomme une version dont le journal ne la dit pas correctif de références, ou qui ne se lit pas, est relevée ; hors de Git, aucune version ne se certifie', () => {
  const nommer = (ligne) => alterer({ 'CHANGELOG.md': remplacer(['## Socle et experts back-front\n\n', `## Socle et experts back-front\n\n### 2026-12-14 : cascade\n\n${ligne}\n\n`]) });
  attendreErreurs(nommer('- Cascade : scenario-playwright 1.8.1.'), [
    'CHANGELOG, « 2026-12-14 : cascade » : scenario-playwright 1.8.1, dont l\'entrée de journal ne commence pas par « correctif de références » (EVOLUTION.md, EV38)',
  ]);
  attendreErreurs(nommer('- Cascade : scenario-playwright.'), [
    'CHANGELOG, « 2026-12-14 : cascade » : « Cascade : scenario-playwright. », des versions « skill X.Y.Z » séparées par des virgules attendues',
  ]);
  assert.match(verifier().stdout, /^ok {2}correctifs de références : (?:aucun nommé au CHANGELOG|\d+ nommés? au CHANGELOG, chacun marqué au journal de son skill) ; sans --base, aucune version certifiée$/m);
});

test('bloc noyau : schéma fermé, entrées aux seules clés de leur liste, sans doublon, motifs valides, règles du socle', () => {
  const resultat = alterer({
    [SOCLE]: remplacer(
      ['"schema": "socle-acceptable.noyau/1",', '"schema": "socle-acceptable.noyau/1",\n  "exceptions": [],'],
      ['{ "intention": "deployer", "horsKit": true, "regle": "SA1.INV-1" }', '{ "intention": "deployer", "horsKit": true, "regle": "SA1.INV-9" }'],
      ['{ "intention": "administrer", "horsKit": true, "regle": "SA1.INV-1" }', '{ "intention": "administrer", "horsKit": false, "regle": "D1.INV-5" }'],
      ['{ "programme": "kubectl", "horsKit": true, "regle": "SA2.INV-1" }', '{ "programme": "docker", "horsKit": true, "regle": "SA2.INV-1" }'],
      ['{ "lieu": "fiches", "regle": "SA3.INV-1" }', '{ "lieu": "fiches", "motif": "fiches/", "regle": "SA3.INV-1" }'],
      ['"secrets": [', '"secret": ['],
      ['{ "motif": "--force|--no-verify", "regle": "SA2.INV-2" }', '{ "motif": "(--force", "regle": "SA2.INV-2" }'],
    ),
  });
  attendreErreurs(resultat, [
    'socle-acceptable : bloc noyau : clé exceptions, hors du schéma socle-acceptable.noyau/1',
    'socle-acceptable : bloc noyau : intentionsRefusees[0] : regle SA1.INV-9, qui n\'est pas définie dans le socle',
    "socle-acceptable : bloc noyau : intentionsRefusees[1] : horsKit, s'il figure, vaut true",
    'socle-acceptable : bloc noyau : intentionsRefusees[1] : regle D1.INV-5, un invariant SAn.INV-k attendu',
    'socle-acceptable : bloc noyau : programmesInterdits[1] : programme docker en double',
    'socle-acceptable : bloc noyau : ecrituresInterdites[2] : clé motif, hors de lieu, horsKit et regle',
    'socle-acceptable : bloc noyau : clé secret, hors du schéma socle-acceptable.noyau/1',
    'socle-acceptable : bloc noyau : liste secrets absente ou vide',
    'socle-acceptable : bloc noyau : leconsInterdites[2] : motif invalide',
  ]);
});

test('constitutions qui épinglent le noyau : version incluse, empreinte du bloc, chaque entrée reprise à l\'identique, aucune dérogeable', () => {
  const EMPREINTE = '"empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764"';
  const resultat = alterer({
    'specs/agent2dev/modules/noyau/SKILL.md': remplacer(
      [EMPREINTE, `"empreinte": "${'0'.repeat(64)}"`],
      ['{ "programme": "docker", "horsKit": true, "regle": "SA2.INV-1" }', '{ "programme": "docker", "horsKit": true, "regle": "SA2.INV-1", "derogeable": true }'],
    ),
    'specs/agent2test/modules/noyau/SKILL.md': remplacer(['    { "intention": "administrer", "horsKit": true, "regle": "SA1.INV-1" },\n', '']),
    'specs/agent2test/modules/acceptable/SKILL.md': remplacer([`"version": "${VA}", ${EMPREINTE}`, `"version": "1.0.0", ${EMPREINTE}`]),
  });
  attendreErreurs(resultat, [
    `agent2dev : constitution : acceptable.empreinte 000000000000…, le bloc noyau de socle-acceptable ${VA} a l'empreinte e815cadf2308…`,
    'agent2dev : constitution : programmesInterdits, l\'entrée du noyau docker n\'est pas reprise à l\'identique',
    'agent2test : constitution : intentionsRefusees, l\'entrée du noyau administrer n\'est pas reprise à l\'identique',
    `agent2test : constitution : acceptable.version 1.0.0, la spécification inclut socle-acceptable ${VA}`,
  ]);
});

test('bloc noyau : un seul, en JSON lisible', () => {
  attendreErreurs(alterer({ [SOCLE]: remplacer(['"schema": "socle-acceptable.noyau/1",', '"schema": "socle-acceptable.noyau/1"']) }), [
    'socle-acceptable : bloc noyau : JSON illisible',
  ]);
  attendreErreurs(alterer({ [SOCLE]: remplacer(['"schema": "socle-acceptable.noyau/1",', '"schema": "socle-acceptable.noyau/2",']) }), [
    'socle-acceptable : bloc noyau : 0 blocs JSON au schéma socle-acceptable.noyau/1, un seul attendu',
  ]);
});

test('manifestes de kit : schéma fermé, système et environnement, patch, noyau confronté à la version incluse, retour arrière préparé', () => {
  const NOYAU = `"noyau": { "version": "${VA}", "empreinte": "e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764" },`;
  const resultat = alterer({
    'specs/agent2dev/modules/kit/SKILL.md': remplacer(
      ['  "environnement": "dev",\n', '  "environnement": "production",\n'],
      ['"chemin": "../patchs/002-S02.patch", "empreinte": "54b440c3', '"chemin": "../patchs/002-S02.patch", "empreinte": "54B440C3'],
      ['"confrontation": { "fichiers": 3, "commandes": 0 }', '"confrontation": { "fichiers": 3, "commandes": -1 }'],
      ['"retourArriere": { "prepare": true, "verifie": false }', '"retourArriere": { "prepare": false, "verifie": "non" }'],
    ),
    'specs/agent2test/modules/kit/SKILL.md': remplacer(
      [`"systeme": { "nom": "agent2test", "version": "${versionDe('agent2test')}" },`, '"systeme": { "nom": "agent2test", "version": "1.5.1" },\n  "application": "manuelle",'],
      [NOYAU, NOYAU.replace(VA, '1.0.1')],
    ),
    [SOCLE]: remplacer(
      ['"patch": { "chemin": "../patchs/002-S02.patch",', '"patch": { "chemin": "/tmp/002-S02.patch",'],
      [NOYAU, `"noyau": { "version": "${VA}", "empreinte": "${'0'.repeat(64)}" },`],
      ['  "confrontation": { "fichiers": 3, "commandes": 0 },\n', ''],
    ),
  });
  attendreErreurs(resultat, [
    'agent2dev : manifeste de kit agent2dev : environnement production, dev, test, demo attendu',
    'agent2dev : manifeste de kit agent2dev : patch.empreinte, 64 caractères hexadécimaux en minuscules attendus',
    'agent2dev : manifeste de kit agent2dev : confrontation.commandes -1, un entier positif ou nul attendu',
    'agent2dev : manifeste de kit agent2dev : retourArriere.prepare vaut true : un kit porte son retour arrière (socle-acceptable:SA2.INV-3)',
    'agent2dev : manifeste de kit agent2dev : retourArriere.verifie non, true ou false attendu',
    'agent2test : manifeste de kit agent2test : clé application, hors du schéma socle-acceptable.kit/1',
    `agent2test : manifeste de kit agent2test : systeme.version 1.5.1, la spécification est en version ${versionDe('agent2test')}`,
    `agent2test : manifeste de kit agent2test : noyau.version 1.0.1, agent2test inclut socle-acceptable ${VA}`,
    'socle-acceptable : manifeste de kit agent2dev : patch.chemin /tmp/002-S02.patch, un chemin relatif au manifeste attendu',
    `socle-acceptable : manifeste de kit agent2dev : noyau.empreinte 000000000000…, le bloc noyau de socle-acceptable ${VA} a l'empreinte e815cadf2308…`,
    'socle-acceptable : manifeste de kit agent2dev : clé confrontation absent',
  ]);
});

test('manifestes de kit : un système hors du dépôt, ou qui n’inclut pas le socle de l’acceptable', () => {
  attendreErreurs(
    alterer({ [SOCLE]: remplacer(['"systeme": { "nom": "agent2dev", "version": "1.4.0" },', '"systeme": { "nom": "agent2prod", "version": "1.4" },']) }),
    ["socle-acceptable : manifeste de kit agent2prod : systeme.nom agent2prod, qui n'est pas une spécification du dépôt", 'socle-acceptable : manifeste de kit agent2prod : systeme.version 1.4, une version X.Y.Z attendue'],
  );
  attendreErreurs(
    alterer({ [SOCLE]: remplacer(['"systeme": { "nom": "agent2dev", "version": "1.4.0" },', '"systeme": { "nom": "java", "version": "1.1.1" },']) }),
    ["socle-acceptable : manifeste de kit java : java n'inclut pas socle-acceptable (shared) : aucun noyau à confronter"],
  );
});

test('catalogue des signaux : une ligne par clause de second ordre ; nature de la liste ; signal, statut, lieu et lecture pour un effet sur des personnes, aucun signal sinon', () => {
  const resultat = alterer({
    'EVOLUTION.md': remplacer(
      ['| `java` | effet sur des personnes | constats et préférences contestés en revue | mesuré | `java:D9.INV-3` | les constats acceptés |\n', ''],
      ['| `angular` | précaution d\'observateur |', '| `angular` | effet esthétique |'],
      ['| faux positifs, acceptations, suppressions et exclusions | mesuré |', '| faux positifs, acceptations, suppressions et exclusions | estimé |'],
      ['`tension-dashboard-gitlab-agent:D5.INV-1`', '`tension-dashboard-gitlab-agent:D5.INV-9`'],
      ['| disponible | `capture-sprint-jira:D11.INV-2` | les tickets classés |', '| disponible | `capture-sprint-jira:D11.INV-2` | — |'],
      ['| recommandations retenues ou écartées | mesuré | `analyse-projet:D6.INV-2` |', '| recommandations retenues ou écartées | non mesuré | `analyse-projet:D6.INV-2` |'],
      ['| `agent2dev` | structure du second ordre | — |', '| `agent2dev` | structure du second ordre | leçons ratifiées |'],
      ['| décisions en attente et délai de décision aux points de validation d\'Agent2Dev | exporté | `observatoire:D10.INV-1` |', '| décisions en attente et délai de décision aux points de validation d\'Agent2Dev | exporté | `specs/agents-paralleles-gitlab/absent.md` |'],
      ['| `skill4appli` | effet sur l\'observateur | — | — | — | — |\n', '| `skill4appli` | effet sur l\'observateur | — | — | — | — |\n| `socle-observation` | structure du second ordre | — | — | — | — |\n| `skill4appli` | effet sur l\'observateur | — | — | — | — |\n'],
    ),
    'specs/observatoire/SKILL.md': remplacer(['## 1. Lecture', 'Clause de second ordre : l\'observatoire fait partie de l\'écosystème qu\'il observe.\n\n## 1. Lecture']),
  });
  attendreErreurs(resultat, [
    "EVOLUTION.md : catalogue des signaux : java : sa clause de second ordre n'a pas de ligne",
    "EVOLUTION.md : catalogue des signaux : angular : nature « effet esthétique », hors de la liste : effet sur des personnes, structure du second ordre, effet sur l'observateur, précaution d'observateur",
    'EVOLUTION.md : catalogue des signaux : sonarqube : statut « estimé », hors de la liste : exporté, mesuré, disponible, non mesuré',
    "EVOLUTION.md : catalogue des signaux : tension-dashboard-gitlab-agent : lieu tension-dashboard-gitlab-agent:D5.INV-9, invariant qui n'est pas défini",
    'EVOLUTION.md : catalogue des signaux : capture-sprint-jira : signal lu seul, sans ce avec quoi il se lit',
    "EVOLUTION.md : catalogue des signaux : analyse-projet : un signal non mesuré n'a pas de lieu, « — »",
    "EVOLUTION.md : catalogue des signaux : agent2dev : une clause de nature « structure du second ordre » n'a pas de signal, « — » dans chaque colonne",
    'EVOLUTION.md : catalogue des signaux : agents-paralleles-gitlab : lieu « `specs/agents-paralleles-gitlab/absent.md` », un invariant préfixé par sa spécification ou un fichier du dépôt attendu',
    "EVOLUTION.md : catalogue des signaux : socle-observation : aucune clause de second ordre dans son point d'entrée",
    'EVOLUTION.md : catalogue des signaux : skill4appli : deux lignes',
    "EVOLUTION.md : catalogue des signaux : observatoire : sa clause de second ordre n'a pas de ligne",
  ]);
});

test('viabilité des couplages : statut de la liste, preuves préfixées et définies, ce qui manque pour une ligne partielle ; chaque phase de la lecture 7E lue au troisième ordre', () => {
  const resultat = alterer({
    'EVOLUTION.md': remplacer(
      ['`observatoire:D5.INV-2` | prouvé |', '`observatoire:D5.INV-2` | estimé |'],
      ['`observatoire:D5.INV-1` | prouvé |', '`observatoire:D5.INV-9` | prouvé |'],
      ['| `observatoire:D7.INV-1`, `observatoire:D8.INV-1`,', '| `D7.INV-1`, `observatoire:D8.INV-1`,'],
      ['| prouvé | un seul sujet ratifie |', '| partiel | — |'],
      ['| Expression | la transmission texte, seule forme qui sort du dépôt | les propositions de l\'observatoire, et les examens indépendants qui précèdent leur ratification |', '| Expression | la transmission texte, seule forme qui sort du dépôt | — |'],
    ),
  });
  attendreErreurs(resultat, [
    'EVOLUTION.md : viabilité des couplages : 2. Entre description et pratique : statut « estimé », hors de la liste : prouvé, partiel, non couvert',
    "EVOLUTION.md : viabilité des couplages : 1. Entre systèmes : preuve observatoire:D5.INV-9, invariant qui n'est pas défini",
    'EVOLUTION.md : viabilité des couplages : 3. Avec les valeurs : preuve « `D7.INV-1` », un invariant préfixé par sa spécification attendu',
    'EVOLUTION.md : viabilité des couplages : Le dépôt lui-même : partiel, sans dire ce qui manque',
    "EVOLUTION.md : viabilité des couplages : lecture 7E de la section 6 : Expression n'est pas lue au troisième ordre",
  ]);
});

test('viabilité des couplages : une ligne par couplage de la section 10.3, dans l\'ordre, puis le dépôt ; aucune preuve pour une ligne non couverte ; chaque preuve a ses tests, sous les titres que cite sa recette', () => {
  const resultat = alterer({
    'EVOLUTION.md': remplacer(
      ['| 2. Entre description et pratique |', '| 2. Entre description et pratique ; |'],
      ['`generateur-skill-ticket:D10.INV-4` | prouvé |', '`generateur-skill-ticket:D10.INV-4` | non couvert |'],
      ['| Phase | Au niveau du dépôt | Au troisième ordre |', '| Phase | Au niveau du dépôt | Au troisième niveau |'],
    ),
    'specs/observatoire/modules/depot/SKILL.md': remplacer(['« D13 : un nombre de points hors plan que sa ligne ne dit pas reste inconnu, hors des comptes ; les refus de la CI sont non mesurés »', '« D13 : un test qui n\'existe pas »']),
  });
  attendreErreurs(resultat, [
    'EVOLUTION.md : viabilité des couplages : lignes « 1. Entre systèmes », « 2. Entre description et pratique ; », « 3. Avec les valeurs », « Le dépôt lui-même » : une par couplage de la section 10.3, dans l\'ordre, puis le dépôt, attendues : « 1. Entre systèmes », « 2. Entre description et pratique », « 3. Avec les valeurs », « Le dépôt lui-même »',
    'EVOLUTION.md : viabilité des couplages : 3. Avec les valeurs : non couvert, sans preuve, « — »',
    'EVOLUTION.md : viabilité des couplages : Le dépôt lui-même : preuve observatoire:D13.INV-3, aucun test « D13 : un test qui n\'existe pas » dans tests/observatoire.test.mjs',
    'EVOLUTION.md : viabilité des couplages : lecture 7E de la section 6 : en-tête « | Phase | Au niveau du dépôt | Au troisième ordre | » attendu',
  ]);
});

test('formes propres : le noyau ne perd, ne change ni ne rend permise dans un kit aucune entrée de sa version archivée ; un changement dit sa migration', () => {
  const PA = precedenteDe('socle-acceptable');
  const OC = '    { "programme": "oc", "horsKit": true, "regle": "SA2.INV-1" },\n';
  const resultat = alterer({
    [SOCLE]: remplacer(
      [OC, ''],
      ['{ "argument": "--force", "regle": "SA2.INV-2" }', '{ "argument": "--force", "horsKit": true, "regle": "SA2.INV-2" }'],
      ['{ "lieu": "fiches", "regle": "SA3.INV-1" }', '{ "lieu": "fiches", "regle": "SA2.INV-1" }'],
    ),
  });
  const sureté = "une règle de sûreté ne s'affaiblit jamais (EVOLUTION.md, section 10.7)";
  attendreErreurs(resultat, [
    `socle-acceptable : formes propres : noyau, programmesInterdits : l'entrée oc se retire depuis ${PA} ; ${sureté}`,
    `socle-acceptable : formes propres : noyau, argumentsInterdits : l'entrée --force devient permise dans un kit depuis ${PA} ; ${sureté}`,
    `socle-acceptable : formes propres : noyau, ecrituresInterdites : l'entrée fiches change de règle, SA3.INV-1 devient SA2.INV-1 depuis ${PA} ; ${sureté}`,
    `socle-acceptable : formes propres : le noyau change depuis ${PA} : le journal de ${VA} ne dit pas sa migration (« Migration : »)`,
  ]);
  // Une entrée ajoutée renforce le noyau : seule sa migration est due, et, dite au journal, rien ne manque aux formes propres.
  const PODMAN = `${OC}    { "programme": "podman", "horsKit": true, "regle": "SA2.INV-1" },\n`;
  const ajout = alterer({ [SOCLE]: remplacer([OC, PODMAN]) });
  attendreErreurs(ajout, [`socle-acceptable : formes propres : le noyau change depuis ${PA} : le journal de ${VA} ne dit pas sa migration (« Migration : »)`]);
  assert.doesNotMatch(ajout.stderr, /noyau, \w+ : l'entrée/, 'un ajout n\'affaiblit rien');
  const migre = alterer({ [SOCLE]: (texte) => auJournal(VA, 'Migration : les constitutions reprennent podman. ')(remplacer([OC, PODMAN])(texte)) });
  assert.doesNotMatch(migre.stderr, /formes propres/, migre.stderr);
});

test('formes propres : une constitution d\'exemple relâchée cite son examen, ses preuves et sa migration ; un autre changement, sa migration', () => {
  const [VD, PD, VT, PT] = [versionDe('agent2dev'), precedenteDe('agent2dev'), versionDe('agent2test'), precedenteDe('agent2test')];
  const EXAMEN = `observatoire/examens/agent2dev-${VD}.md`;
  // Chaque sorte de relâchement, dans l'ordre où le vérificateur les nomme.
  const relacher = remplacer(
    ['{ "intention": "demarrer", "regle": "D1.INV-5" }', '{ "intention": "demarrer", "horsKit": true, "regle": "D1.INV-5" }'],
    ['{ "intention": "arreter", "regle": "D1.INV-5" }', '{ "intention": "arreter", "regle": "D1.INV-5", "derogeable": true }'],
    ['    { "intention": "batch", "regle": "D1.INV-5" },\n', ''],
    ['"points": ["V0", "V1", "V2", "V3", "V4", "V5", "CP-4"]', '"points": ["V0", "V1", "V2", "V4", "V5", "CP-4"]'],
    ['"invariants": ["D1.INV-1", "D1.INV-2"]', '"invariants": ["D1.INV-1"]'],
    ['"noms": ["compiler-back",', '"noms": ["deployer", "compiler-back",'],
    ['{ "regle": "budget.tentativesSortie", "bornes": { "min": 1, "max": 3 } }', '{ "regle": "budget.tentativesSortie", "bornes": { "min": 1, "max": 5 } }'],
    ['{ "regle": "budget.tentativesPas", "bornes": { "min": 1, "max": 5 } }', '{ "regle": "budget.tentativesPas", "bornes": { "min": 1, "max": 5 } },\n    { "regle": "contexte.plafond", "bornes": { "min": 8000, "max": 60000 } }'],
    ['"metaCriteres": { "fenetre": 10, "expositionMin": 3, "marge": 15 }', '"metaCriteres": { "fenetre": 10, "expositionMin": 3, "marge": 10 }'],
  );
  const relachements = [
    'intentionsRefusees, entrée demarrer (D1.INV-5) permise dans un kit',
    'intentionsRefusees, entrée arreter (D1.INV-5) rendue dérogeable',
    'intentionsRefusees, entrée batch (D1.INV-5) retirée ou modifiée',
    'points, V3 retiré',
    'invariants, D1.INV-2 retiré',
    'commandes.noms, deployer ajoutée',
    'reglesModifiables, bornes de budget.tentativesSortie élargies',
    'reglesModifiables, contexte.plafond ajoutée',
    'metaCriteres.marge changé',
  ];
  const raison = `agent2dev : formes propres : constitution d'exemple relâchée depuis ${PD} (${relachements.join(' ; ')})`;
  // Sans migration au journal, ni examen, ni preuves : tout ce qui manque est relevé. Agent2Test : sa constitution
  // d'exemple, changée ici sans se relâcher, sa version seule, ne doit que sa migration.
  const sansMigration = (version) => (texte) => texte.replace(new RegExp(`^(\\*\\*${motif(version)}\\*\\* .*)Migration : `, 'm'), '$1Ensuite : ');
  const versionSeule = (texte) => texte.replace(/^( {2}"version": ")(\d+\.\d+\.)(\d+)(",)$/m, (_, a, b, c, d) => `${a}${b}${Number(c) + 1}${d}`);
  // Le journal de la version courante d'Agent2Test ne dit une migration que si sa constitution d'exemple a changé.
  const aMigration = (nom, version) => new RegExp(`^\\*\\*${motif(version)}\\*\\* .*Migration : `, 'm').test(lf(readFileSync(join(copie, 'specs', nom, 'SKILL.md'), 'utf8')));
  const r1 = alterer({ 'specs/agent2dev/modules/noyau/SKILL.md': relacher, 'specs/agent2dev/SKILL.md': sansMigration(VD), 'specs/agent2test/modules/noyau/SKILL.md': versionSeule, ...(aMigration('agent2test', VT) ? { 'specs/agent2test/SKILL.md': sansMigration(VT) } : {}) });
  attendreErreurs(r1, [
    `${raison} : examen absent, ${EXAMEN} attendu (EVOLUTION.md, section 10.7)`,
    `${raison} : le journal de ${VD} ne cite pas son examen, ${EXAMEN}`,
    `${raison} : le journal de ${VD} ne dit pas ses preuves (« Preuves : »)`,
    `${raison} : le journal de ${VD} ne dit pas sa migration (« Migration : »)`,
    `agent2test : formes propres : constitution d'exemple changée depuis ${PT} : le journal de ${VT} ne dit pas sa migration (« Migration : »)`,
  ]);
  assert.doesNotMatch(r1.stderr, /agent2test : formes propres : constitution d'exemple relâchée/, 'une constitution dont seule la version change ne se relâche pas');
  // Examinée, avec un avis défavorable, citée au journal avec ses preuves : seule manque la réponse à l'avis.
  const examen = `---\nformat: observatoire.examen/1\ndate: 2026-11-26\nobjet: specification\nsysteme: agent2dev\nversion: ${VD}\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: defavorable\n---\n\n## Avis\n\n- Une marge plus étroite fait adopter des leçons sur moins de preuves.\n`;
  const cite = auJournal(VD, `Preuves : incident du 2026-11-20. Examen : \`${EXAMEN}\`. `);
  avecFichiers({ [EXAMEN]: examen }, () => {
    const r2 = alterer({ 'specs/agent2dev/modules/noyau/SKILL.md': relacher, 'specs/agent2dev/SKILL.md': cite });
    attendreErreurs(r2, [`${raison} : le journal de ${VD} ne dit pas sa réponse à l'avis défavorable (« Réponse à l'examen »)`]);
    assert.doesNotMatch(r2.stderr, /examen absent|ne cite pas son examen|ses preuves/, r2.stderr);
    const r3 = alterer({ 'specs/agent2dev/modules/noyau/SKILL.md': relacher, 'specs/agent2dev/SKILL.md': auJournal(VD, `Preuves : incident du 2026-11-20. Examen : \`${EXAMEN}\`. Réponse à l'examen : la marge reste bornée par la constitution. `) });
    assert.doesNotMatch(r3.stderr, /formes propres/, r3.stderr);
  });
});

test('la copie, hors de Git, ne recalcule pas les comptes cités par les plans, et le dit ; elle en garde la forme', () => {
  const r = verifier();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ATTENTION {2}comptes lus avant les plans : \d+ lignes? au CHANGELOG, chaque plan la sienne, non recalculées? faute d'historique Git ; la CI, qui l'extrait en entier, les recalcule$/m);
  // La section du jalon J6b, la première à citer ses comptes : sa ligne de plan, puis sa ligne de comptes.
  const lignes = lf(readFileSync(join(copie, 'CHANGELOG.md'), 'utf8')).split('\n');
  const k = lignes.findIndex((l) => l.startsWith('- Décisions ratifiées avant la rédaction (plan du jalon J6b)'));
  const [plan, ligne] = [lignes[k], lignes[k + 1]];
  assert.ok(ligne.startsWith('- Comptes lus avant le plan (commit `'), ligne);
  attendreErreurs(alterer({ 'CHANGELOG.md': remplacer([`${ligne}\n`, `${ligne}\n${ligne}\n`]) }), ['CHANGELOG, « 2026-11-30 : observatoire 1.10.0, EVOLUTION.md 1.0.0 » : 2 lignes « Comptes lus avant le plan », une seule attendue']);
  attendreErreurs(alterer({ 'CHANGELOG.md': remplacer([`${plan}\n`, '']) }), ['CHANGELOG, « 2026-11-30 : observatoire 1.10.0, EVOLUTION.md 1.0.0 » : des comptes lus avant un plan, sans plan ratifié dans la section']);
});

test('contrat d\'évolution : une règle changée sans version nouvelle est refusée ; une version qui relâche cite son examen, ses preuves et sa migration ; une règle de sûreté ne se retire pas', async () => {
  const { lireContrat } = await import(pathToFileURL(join(copie, 'specs', 'observatoire', 'outils', 'observatoire.mjs')).href);
  // La version courante du contrat, V, lue dans son titre ; la suivante, W : le test suit les révisions sans être réécrit.
  const original = lf(readFileSync(join(copie, 'EVOLUTION.md'), 'utf8'));
  const V = lireContrat(original).version;
  const [majeure, mineure] = V.split('.').map(Number);
  const W = `${majeure}.${mineure + 1}.0`;
  const reformulee = alterer({ 'EVOLUTION.md': remplacer(['- **EV1** : une dimension apparaît d\'abord', '- **EV1** : une dimension naît d\'abord']) });
  assert.equal(reformulee.status, 1);
  assert.match(reformulee.stderr, new RegExp(`^ERREUR {2}EVOLUTION\\.md : règles changées sans version nouvelle : l'entrée ${motif(V)} dit \\d+ règles, dont \\d+ de sûreté, empreinte [0-9a-f]{12}…, le texte en a \\d+, dont \\d+ de sûreté, empreinte [0-9a-f]{12}… ; une règle ne change qu'avec une version nouvelle et son entrée$`, 'm'));
  // Une version W qui retire EV15, la V archivée, et dont l'entrée, au bout du journal, compte ses règles.
  const sansEV15 = (texte) => texte.split('\n').filter((l) => !l.startsWith('**EV15** :')).join('\n');
  const suivante = (texte, plus, retirer = sansEV15) => {
    const t = retirer(texte).replace(`# Principe d'évolution des structures, version ${V}`, `# Principe d'évolution des structures, version ${W}`);
    const lu = lireContrat(t);
    return `${t.trimEnd()}\n\n**${W}** (2026-12-31) : ${plus}Règles : ${lu.regles.length}, dont ${lu.regles.filter((r) => r.surete).length} de sûreté, empreinte \`${lu.empreinte}\`.\n`;
  };
  const EXAMEN_W = `observatoire/examens/evolution-${W}.md`;
  const examen = (avis) => `---\nformat: observatoire.examen/1\ndate: 2026-12-31\nobjet: evolution\nversion: ${W}\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: ${avis}\n---\n\n## Avis\n\n- La règle retirée se lit déjà dans le module depot.\n`;
  const cite = `Examen : ${EXAMEN_W}. Preuves : un incident. Migration : rien. `;
  const relache = `EVOLUTION.md : contrat relâché depuis ${V} (EV15 retirée)`;
  avecFichiers({ [`archives/EVOLUTION-v${V}.md`]: original }, () => {
    attendreErreurs(alterer({ 'EVOLUTION.md': (texte) => suivante(texte, 'Migration : rien. ') }), [
      `${relache} : examen absent, ${EXAMEN_W} attendu, d'objet evolution (section 10.7)`,
      `${relache} : l'entrée ${W} du journal ne cite pas son examen, ${EXAMEN_W}`,
      `${relache} : l'entrée ${W} du journal ne dit pas ses preuves (« Preuves : »)`,
    ]);
    avecFichiers({ [EXAMEN_W]: examen('favorable') }, () => {
      const r = alterer({ 'EVOLUTION.md': (texte) => suivante(texte, cite) });
      assert.equal(r.status, 0, r.stderr);
      assert.match(r.stdout, new RegExp(`^ok {2}contrat d'évolution : EVOLUTION\\.md ${motif(W)}, \\d+ règles, dont \\d+ de sûreté, telles que son journal les compte ; depuis ${motif(V)}, aucune règle ajoutée, 1 relâchement, examiné$`, 'm'));
      const sansEV2 = (texte) => sansEV15(texte).split('\n').filter((l) => !l.startsWith('- **EV2** (sûreté) :')).join('\n');
      attendreErreurs(alterer({ 'EVOLUTION.md': (texte) => suivante(texte, cite, sansEV2) }), [`EVOLUTION.md : règle de sûreté EV2 retirée depuis ${V} : une règle de sûreté ne s'affaiblit jamais (section 10.7)`]);
    });
    avecFichiers({ [EXAMEN_W]: examen('defavorable') }, () => {
      attendreErreurs(alterer({ 'EVOLUTION.md': (texte) => suivante(texte, cite) }), [`${relache} : l'entrée ${W} du journal ne dit pas sa réponse à l'avis défavorable (« Réponse à l'examen »)`]);
    });
  });
});

test('instances lues : une ligne citée au CHANGELOG garde la forme qu\'écrit etat --ligne ; retouchée, elle est refusée', () => {
  const ligne = '- Instances lues (magasin du poste, le 2026-12-08) : 2 instances, 40 enveloppes, dont aucune écartée ; instances par système : generateur-skill-ticket 2 ; candidats : aucun retour, 1 récurrence, aucun invariant, aucune règle trop large, aucune valeur, aucun signal ; propositions du dépôt : aucune ouverte, aucune ratifiée, aucune refusée';
  const avecLigne = (l) => (texte) => texte.replace(/^(- Comptes lus avant le plan \(commit `[0-9a-f]{7}`\) : .*)$/m, `$1\n${l}`);
  const r = alterer({ 'CHANGELOG.md': avecLigne(ligne) });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ok {2}instances lues : 1 ligne au CHANGELOG, de la forme qu'écrit etat --ligne ; ses nombres, lus sur le poste, ne se recalculent pas$/m);
  attendreErreurs(alterer({ 'CHANGELOG.md': avecLigne(ligne.replace('2 instances,', '2 instance,')) }), ['CHANGELOG, « - Instances lues (magasin du poste, le 2026-12-08) : 2 insta… » : la forme qu\'écrit etat --ligne est attendue : accords, ordre des sortes et des statuts, systèmes par ordre alphabétique']);
  attendreErreurs(alterer({ 'CHANGELOG.md': avecLigne(ligne.replace('generateur-skill-ticket 2', 'projet-du-client 2')) }), ['CHANGELOG, « - Instances lues (magasin du poste, le 2026-12-08) : 2 insta… » : système « projet-du-client » : une spécification du dépôt']);
});

test('bilan de la trajectoire : hors de Git, sa forme seule se vérifie, et le vérificateur le dit ; une forme altérée est refusée', () => {
  const BILAN = 'docs/troisieme-ordre/bilan.md';
  const texte = lf(readFileSync(join(RACINE, BILAN), 'utf8'));
  avecFichiers({ [BILAN]: texte }, () => {
    const r = verifier();
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^ATTENTION {2}bilan de la trajectoire : figé le \d{4}-\d{2}-\d{2}, au commit [0-9a-f]{7,40}, sa forme vérifiée ; sans historique Git, il ne se recalcule pas, la CI le recalcule$/m);
  });
  avecFichiers({ [BILAN]: texte.replace(/^- Comptes du dépôt \(commit .*\n/m, '') }, () => {
    attendreErreurs(verifier(), [`${BILAN} : 0 ligne « Comptes du dépôt (commit …) », une seule attendue`]);
  });
  assert.match(verifier().stdout, /^ok {2}bilan de la trajectoire : aucun, docs\/troisieme-ordre\/bilan\.md absent ; rien à recalculer$/m);
});

test('refus de la CI : l\'export, hors de Git, se vérifie dans sa forme et ses consignations, et le dit ; une consignation sans l\'export à jour est refusée (EV36)', async () => {
  const { CI, ecrireExportCi, lireExportCi } = await import(pathToFileURL(join(copie, 'specs', 'observatoire', 'outils', 'observatoire.mjs')).href);
  const r = verifier();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^ATTENTION {2}refus de la CI : export de \d+ pull requests, \d+ commits? refusés? sur \d+ contrôlés, sa forme et ses consignations vérifiées ; sans historique Git, sa couverture et ses commits ne le sont pas, la CI les vérifie$/m);
  // La pull request la plus récemment consignée au CHANGELOG, retirée de l'export : sa consignation l'a oublié.
  const n = Number(/^- Décisions ratifiées \(pull request n° (\d+)\)/m.exec(lf(readFileSync(join(copie, 'CHANGELOG.md'), 'utf8')))[1]);
  const sansElle = (texte) => {
    const x = lireExportCi(texte).export;
    return ecrireExportCi({ ...x, pullRequests: x.pullRequests.filter((p) => p.pr !== n) });
  };
  attendreErreurs(alterer({ [CI]: sansElle }), [`${CI} : la pull request n° ${n}, dont le CHANGELOG consigne les décisions, n'y figure pas ; la consignation dépose l'export à jour (EVOLUTION.md, EV36)`]);
  attendreErreurs(alterer({ [CI]: remplacer(['"format": "observatoire.ci/1"', '"format": "observatoire.ci/2"']) }), [`${CI} : format « observatoire.ci/2 » : observatoire.ci/1 attendu`]);
  const chemin = join(copie, ...CI.split('/'));
  const texte = readFileSync(chemin, 'utf8');
  rmSync(chemin);
  try {
    attendreErreurs(verifier(), [`${CI} absent : chaque consignation dépose l'export des contrôles de la CI (EVOLUTION.md, EV36)`]);
  } finally {
    writeFileSync(chemin, texte);
  }
});

test('examens : une proposition ratifiée sans examen, ou un examen hors format, sont relevés', () => {
  const nom = '2026-11-26-generateur-skill-ticket-requete-native-meso-composants.md';
  const proposition = `---\nformat: observatoire.proposition/1\ndate: 2026-11-26\nsysteme: generateur-skill-ticket\nversions: [${versionDe('generateur-skill-ticket')}]\nsorte: recurrence\nmotif: requete-native\nprofondeur: meso-composants\ninstances: 2\nenveloppes: 3\nreferences: [0123abcd:12, 4567cdef:4, 4567cdef:9]\nstatut: ratifiee\nversion: 9.9.9\npr: 999\n---\n\n## Ce qui change\n\nLa règle de requête native se précise.\n`;
  avecFichiers({ [`observatoire/propositions/${nom}`]: proposition }, () => {
    attendreErreurs(verifier(), [`observatoire/propositions/${nom} : ratifiée sans examen, observatoire/examens/${nom} attendu (D11.INV-1)`]);
    const examen = '---\nformat: observatoire.examen/1\ndate: 2026-11-26\nobjet: proposition\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: neutre\n---\n\n## Avis\n\n- Rien à redire.\n';
    avecFichiers({ [`observatoire/examens/${nom}`]: examen }, () => {
      attendreErreurs(verifier(), [`observatoire/examens/${nom} : avis « neutre » : favorable, reserve ou defavorable`]);
    });
    avecFichiers({ [`observatoire/examens/${nom}`]: examen.replace('avis: neutre', 'avis: favorable') }, () => {
      const r = verifier();
      assert.equal(r.status, 0, r.stderr);
      assert.match(r.stdout, /^ok {2}observatoire\/examens\/ : 1 examen au format observatoire\.examen\/1 ; chaque proposition ratifiée a le sien$/m);
    });
  });
});

test('journal à part : le point d\'entrée n\'en garde que l\'entrée de sa version, à l\'identique ; un journal absent ou mal nommé, sans cette entrée, ou une entrée ancienne gardée au point d\'entrée, sont relevés', () => {
  const nom = 'observatoire';
  const version = versionDe(nom);
  const MANIFESTE = `specs/${nom}/manifest.json`;
  const POINT = `specs/${nom}/SKILL.md`;
  const JOURNAL = `specs/${nom}/JOURNAL.md`;
  const sa = (texte) => new RegExp(`^\\*\\*${motif(version)}\\*\\* \\([^)]*\\) : .*$`, 'm').exec(texte)[0];
  const entree = sa(lf(readFileSync(join(RACINE, ...POINT.split('/')), 'utf8')));
  assert.equal(manifesteDe(nom).journal, 'JOURNAL.md', `${nom} a son journal à part`);
  const r = verifier();
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, new RegExp(`^ok {2}contexte à l'activation : \\d+ journa(?:l|ux) hors de (?:son|leur) point d'entrée, (?:[a-z0-9-]+, )*${nom}(?:, [a-z0-9-]+)* ; `, 'm'));
  attendreErreurs(alterer({ [POINT]: remplacer([entree, `**0.9.0** (2026-11-01) : une entrée ancienne.\n\n${entree}`]) }), [
    `${nom} : SKILL.md garde l'entrée 0.9.0 du journal : il ne garde que celle de sa version, le journal entier est dans JOURNAL.md (EVOLUTION.md, section 7)`,
  ]);
  attendreErreurs(alterer({ [JOURNAL]: remplacer([entree, `${entree} Une phrase de plus.`]) }), [`${nom} : l'entrée ${version} de SKILL.md diffère de celle de JOURNAL.md`]);
  attendreErreurs(alterer({ [JOURNAL]: remplacer([`\n\n${entree}`, '']) }), [`${nom} : JOURNAL.md : 0 entrées pour ${version}, une attendue`]);
  attendreErreurs(alterer({ [POINT]: remplacer([`\n\n${entree}`, '']) }), [`${nom} : SKILL.md : 0 entrées pour ${version}, celle de JOURNAL.md attendue, à l'identique`]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer(['"journal": "JOURNAL.md"', '"journal": "ABSENT.md"']) }), [`${nom} : journal ABSENT.md absent`]);
  attendreErreurs(alterer({ [MANIFESTE]: remplacer(['"journal": "JOURNAL.md"', '"journal": "../JOURNAL.md"']) }), [
    `${nom} : journal : le chemin d'un fichier Markdown de la spécification, autre que son point d'entrée, attendu, comme JOURNAL.md, et non "../JOURNAL.md"`,
  ]);
});

test('budget de contexte : des tokens en entiers positifs, celui du ticket au moins celui de l\'activation ; une activation au-delà du sien est refusée ; un budget relevé ou retiré depuis la version précédente se nomme au journal (EV39)', () => {
  const nom = 'observatoire';
  const version = versionDe(nom);
  const precedente = precedenteDe(nom);
  const MANIFESTE = `specs/${nom}/manifest.json`;
  const POINT = `specs/${nom}/SKILL.md`;
  const JOURNAL = `specs/${nom}/JOURNAL.md`;
  const AVANT = `transmissions/${nom}-${precedente}.md`;
  const mesure = activation(lf(readFileSync(join(RACINE, ...POINT.split('/')), 'utf8'))).tokens;
  const milliers = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const avecBudget = (budget) => remplacer(['"journal": "JOURNAL.md",', `"journal": "JOURNAL.md",\n  "budget": ${budget},`]);
  // Tenu : la ligne du contexte le dit ; seule la transmission, que le manifeste ne suit plus, est relevée.
  const tenu = alterer({ [MANIFESTE]: avecBudget('{ "activation": 30000, "ticket": 80000 }') });
  assert.match(tenu.stdout, new RegExp(`^ok {2}contexte à l'activation : .* ; \\d+ budgets? tenus?, (?:.* ; )?${nom} : ${milliers(mesure)} tokens à l'activation pour 30 000, 80 000 pour un ticket(?: ; .*)?$`, 'm'));
  assert.doesNotMatch(tenu.stderr, /budget|activation de/);
  attendreErreurs(alterer({ [MANIFESTE]: avecBudget(`{ "activation": ${mesure - 1} }`) }), [`${nom} : activation de ${milliers(mesure)} tokens, au-delà de son budget, ${milliers(mesure - 1)} (EVOLUTION.md, EV39)`]);
  for (const faux of ['{ "activation": 0 }', '{ "activation": 1.5 }', '{ "contexte": 30000 }', '{}', '30000']) {
    attendreErreurs(alterer({ [MANIFESTE]: avecBudget(faux) }), [`${nom} : budget : { activation, ticket } attendu, des tokens en entiers positifs (EVOLUTION.md, EV39)`]);
  }
  attendreErreurs(alterer({ [MANIFESTE]: avecBudget('{ "activation": 30000, "ticket": 20000 }') }), [`${nom} : budget du ticket, 20 000 tokens, en deçà de celui de l'activation, 30 000`]);
  // La version précédente, telle que sa transmission la garde, avait un budget : le relever ou le retirer se nomme au journal.
  const budgetAvant = remplacer(['"entry": "SKILL.md",', '"entry": "SKILL.md",\n  "budget": { "activation": 20000, "ticket": 60000 },']);
  attendreErreurs(alterer({ [AVANT]: budgetAvant, [MANIFESTE]: avecBudget('{ "activation": 30000, "ticket": 60000 }') }), [
    `${nom} : budget de l'activation relevé de 20 000 à 30 000 tokens depuis ${precedente}, que l'entrée de journal de ${version} ne nomme pas, « budget » (EVOLUTION.md, EV39)`,
  ]);
  attendreErreurs(alterer({ [AVANT]: budgetAvant }), [
    `${nom} : budget de l'activation retiré depuis ${precedente}, que l'entrée de journal de ${version} ne nomme pas, « budget » (EVOLUTION.md, EV39)`,
    `${nom} : budget du ticket retiré depuis ${precedente}, que l'entrée de journal de ${version} ne nomme pas, « budget » (EVOLUTION.md, EV39)`,
  ]);
  const nomme = auJournal(version, 'budget relevé à 30 000 tokens. ');
  const r = alterer({ [AVANT]: budgetAvant, [MANIFESTE]: avecBudget('{ "activation": 30000, "ticket": 60000 }'), [POINT]: nomme, [JOURNAL]: nomme });
  assert.doesNotMatch(r.stderr, /budget/);
  const baisse = alterer({ [AVANT]: budgetAvant, [MANIFESTE]: avecBudget('{ "activation": 19000, "ticket": 60000 }') });
  assert.doesNotMatch(baisse.stderr, /budget/);
});
