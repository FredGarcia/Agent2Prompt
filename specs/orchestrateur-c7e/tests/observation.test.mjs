// Recette de l'export de l'orchestrateur vers le socle d'observation (orchestrateur-c7e 3.7.0, D12 ; socle-observation
// 1.2.0, SO1 à SO4), sur un projet d'épreuve dont la recette construit l'historique Git : installation avec le
// registre de départ, une entrée proposée par un commit de second ordre, des écarts inscrits, une revue qui promeut,
// propose et retire ; depuis 3.10.0, une campagne de mesure close et une en cours. Les dates des commits sont
// fixées : deux projets construits de même donnent le même journal.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembler, sourcePartagee } from '../../../tools/bundle.mjs';
import { exporter as exporterGenerateur } from '../../generateur-skill-ticket/outils/observation.mjs';
import {
  CHAMPS_ENVELOPPE, JOURNAL, REQUIS_ENVELOPPE, SEL, TETE, campagnesCommitees, conceptsDeDepart, controlerEnveloppe, empreinteSalee, etat, exporter, lireJournal, lireSel, principal, repertoireGitCommun, sha256, traduireCampagne, traduireConcept, verifierJournal,
} from '../outils/observation.mjs';
import { CAMPAGNES, FORMAT_CAMPAGNE, FORMAT_EVALUATION, FORMAT_RESULTAT, empreinteDuPlan, indicateurs, mesurer, milliemes, texteDuResultat } from '../outils/campagne.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const RACINE = join(SPEC, '..', '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MANIFESTE = JSON.parse(lire(join(SPEC, 'manifest.json')));
const ENTREE = lire(join(SPEC, 'SKILL.md'));
const DEPART = JSON.parse(/Registre de départ[\s\S]*?```json\n([\s\S]*?)\n```/.exec(ENTREE)[1]);
const MODELE = /```markdown\n(# Registre des écarts[\s\S]*?)\n```/.exec(lire(join(SPEC, 'meso-contrats.md')))[1];
const SEL_EPREUVE = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff';
const RELECTEUR = 'Jean Dupont';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const temporaire = (nom) => mkdtempSync(join(tmpdir(), `orchestrateur-${nom}-`));

/** Un dépôt Git d'épreuve, configuré pour des commits reproductibles. */
function depotGit(nom) {
  const p = temporaire(nom);
  git(p, 'init', '-q');
  git(p, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(p, 'config', k, v);
  return p;
}

/** Le dépôt de tickets d'épreuve (D14), avec son dépôt de l'application, à côté, que rien ne touche. */
function depot() {
  const p = depotGit('tickets');
  const application = depotGit('application');
  commit(p, 'Dépôt de tickets de l\'application', '2026-11-01 09:00:00', { 'docs/c7e/depots.json': `${JSON.stringify({ format: 'orchestrateur-c7e.depots/1', application: [{ nom: 'application', chemin: application }] }, null, 2)}\n` });
  return p;
}

const dateDe = (date) => ({ ...process.env, GIT_AUTHOR_DATE: `${date} +0000`, GIT_COMMITTER_DATE: `${date} +0000` });

/**
 * Un commit daté, avec ses seuls fichiers : chemin → contenu, ou null pour le supprimer. Le journal d'enveloppes et
 * sa tête restent hors des commits, comme avant que le développeur les versionne.
 */
function commit(p, message, date, fichiers) {
  for (const [chemin, contenu] of Object.entries(fichiers)) {
    if (contenu === null) rmSync(join(p, chemin));
    else {
      mkdirSync(dirname(join(p, chemin)), { recursive: true });
      writeFileSync(join(p, chemin), contenu);
    }
  }
  execFileSync('git', ['add', '-A', '--', ...Object.keys(fichiers)], { cwd: p });
  execFileSync('git', ['commit', '-q', '-F', '-'], { cwd: p, env: dateDe(date), input: message, stdio: ['pipe', 'pipe', 'ignore'] });
}

/** Fusion d'une branche dans la branche courante, par un commit de fusion daté. */
function fusion(p, branche, date) {
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', `Merge branch ${branche}`, branche], { cwd: p, env: dateDe(date), stdio: ['ignore', 'pipe', 'ignore'] });
}

const concepts = (...entrees) => `${JSON.stringify({ schemaVersion: 1, concepts: entrees }, null, 2)}\n`;
const entree = (id, status) => ({ ...DEPART.concepts[0], id, name: `Concept ${id}`, status });
const avecDepart = (...autres) => concepts(...DEPART.concepts, ...autres);
const sansPedagogie = (...autres) => concepts(...DEPART.concepts.filter((c) => c.id !== 'C_PEDAGOGIE_001'), ...autres);
const ecarts = (...lignes) => `${MODELE}\n${lignes.map((l) => `| ${l.join(' | ')} |`).join('\n')}\n`;
const LIGNES = [
  ['2026-11-04', 'ABCDE-3512', 'java:D4.INV-1, changeset appliqué', 'changeset appliqué modifié en place', 'respecter : un nouveau changeset'],
  ['2026-11-04', 'ABCDE-3512', 'meso-contrats, § 1, rollback', 'changeset sans rollback, chez le client Dupont', `dérogation validée par ${RELECTEUR}`],
  ['2026-11-04', 'ABCDE-3512', 'D8.INV-2', 'contradiction entre le fichier d\'invariants et le socle', ''],
];
const LIGNE_3_DECIDEE = [...LIGNES[2].slice(0, 4), 'respecter : le socle l\'emporte'];

/** Le projet d'épreuve, commit par commit ; `jusqua` arrête l'historique après ce commit. */
function projet({ jusqua = 5 } = {}) {
  const p = depot();
  const etapes = [
    () => commit(p, 'ABCDE-3500 : [É0-C7E] chore(c7e): installer l\'orchestrateur', '2026-11-02 09:00:00', { 'docs/c7e/concepts.json': avecDepart(), 'docs/c7e/registre-ecarts.md': `${MODELE}\n` }),
    () => commit(p, 'ABCDE-3512 : [É7-C7E] docs(c7e): proposer l\'évaluation d\'un index pour toute colonne filtrée', '2026-11-03 10:00:00', { 'docs/c7e/concepts.json': avecDepart(entree('C_PERFORMANCE_001', 'proposed')) }),
    () => commit(p, 'ABCDE-3512 : [É6-TEST] docs(c7e): inscrire les écarts', '2026-11-04 11:00:00', { 'docs/c7e/registre-ecarts.md': ecarts(...LIGNES) }),
    () => commit(p, 'Revue du registre des concepts', '2026-11-05 09:00:00', { 'docs/c7e/concepts.json': avecDepart(entree('C_PERFORMANCE_001', 'experimental'), entree('C_SECURITE_001', 'proposed')) }),
    () => commit(p, 'Revue : retraits, et l\'écart arbitré', '2026-11-06 09:00:00', { 'docs/c7e/concepts.json': sansPedagogie(entree('C_PERFORMANCE_001', 'experimental')), 'docs/c7e/registre-ecarts.md': ecarts(LIGNES[0], LIGNES[1], LIGNE_3_DECIDEE) }),
  ];
  etapes.slice(0, jusqua).forEach((f) => f());
  return p;
}

/** Fichiers sous `racine`, chemin relatif → empreinte ; `sauf` : chemins relatifs écartés. */
function inventaire(racine, { sauf = [] } = {}) {
  const res = {};
  const parcourir = (dossier) => {
    for (const d of readdirSync(dossier, { withFileTypes: true })) {
      const chemin = join(dossier, d.name);
      const rel = relative(racine, chemin).split(sep).join('/');
      if (sauf.some((s) => rel === s || rel.startsWith(`${s}/`))) continue;
      if (d.isDirectory()) parcourir(chemin);
      else res[rel] = sha256(readFileSync(chemin, 'latin1'));
    }
  };
  parcourir(racine);
  return res;
}

function lancer(...argv) {
  const sortie = [];
  const erreur = [];
  const code = principal(argv, (l) => sortie.push(l), (l) => erreur.push(l));
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

const enveloppes = (p) => lireJournal(p).enveloppes;
const texteDe = (p, rel) => lire(join(p, rel));

// ---- D12 : l'export de l'orchestrateur ----

test('D12 : l\'export lit les deux registres et leur historique sans rien modifier, et n\'écrit que le journal de l\'orchestrateur, sa tête et le sel', () => {
  const p = projet();
  const avant = inventaire(p, { sauf: ['.git'] });
  const tete = git(p, 'rev-parse', 'HEAD');
  const r = lancer('exporter', '--projet', p);
  assert.equal(r.code, 0, r.erreur);
  const apres = inventaire(p, { sauf: ['.git'] });
  assert.deepStrictEqual(Object.keys(apres).filter((k) => !(k in avant)).sort(), [JOURNAL, TETE].sort());
  for (const [k, v] of Object.entries(avant)) assert.equal(apres[k], v, `${k} inchangé`);
  assert.equal(git(p, 'rev-parse', 'HEAD'), tete, 'aucun commit');
  assert.deepStrictEqual(git(p, 'status', '--porcelain').split('\n').sort(), [`?? ${JOURNAL}`, `?? ${TETE}`].sort(), 'le développeur versionne le journal et sa tête');
  assert.deepStrictEqual(readdirSync(join(p, '.git', 'agent2prompt')), ['sel']);
  const xs = enveloppes(p);
  assert.equal(xs.length, 8, 'cinq événements du registre des concepts, trois lignes décidées des écarts');
  for (const x of xs) assert.deepStrictEqual(x.systeme, { nom: 'orchestrateur-c7e', version: MANIFESTE.version });
});

test('D12 : une instance, une identité : le générateur et l\'orchestrateur d\'un projet ont le même sel ; sans lui, tout journal du projet arrête l\'export', () => {
  const p = projet();
  mkdirSync(join(p, 'docs', 'demandes'), { recursive: true });
  cpExemple(p);
  assert.deepStrictEqual(exporterGenerateur({ projet: p }).erreurs, [], 'le générateur exporte d\'abord, et tire le sel');
  assert.equal(lancer('exporter', '--projet', p).code, 0);
  const instanceGenerateur = lireJournal(p, 'docs/c7e/observations.jsonl').enveloppes[0].instance;
  assert.ok(enveloppes(p).every((x) => x.instance === instanceGenerateur), 'les deux journaux portent la même instance');

  const q = projet();
  cpExemple(q);
  assert.deepStrictEqual(exporterGenerateur({ projet: q }).erreurs, []);
  rmSync(join(repertoireGitCommun(q), SEL));
  const r = lancer('exporter', '--projet', q);
  assert.equal(r.code, 1);
  assert.match(r.erreur, /sel de l'instance absent de <git-common-dir>\/agent2prompt\/sel alors que docs\/c7e\/observations\.jsonl existe/);
  assert.equal(existsSync(join(q, JOURNAL)), false);

  const s = projet();
  cpExemple(s);
  assert.deepStrictEqual(exporterGenerateur({ projet: s }).erreurs, []);
  writeFileSync(join(repertoireGitCommun(s), SEL), `${'f'.repeat(64)}\n`);
  const r2 = lancer('exporter', '--projet', s);
  assert.equal(r2.code, 1);
  assert.match(r2.erreur, /le sel de ce clone n'est pas celui de l'instance du journal docs\/c7e\/observations\.jsonl/);
  assert.equal(existsSync(join(s, JOURNAL)), false);

  const horsGit = temporaire('hors-git');
  assert.match(exporter({ projet: horsGit, sel: SEL_EPREUVE }).erreurs[0], /n'est pas un dépôt Git : le dépôt de tickets est un dépôt Git du poste \(D14\.INV-2\) : rien n'est exporté/);
  assert.match(exporter({ projet: horsGit, sel: SEL_EPREUVE, garde: false }).erreurs[0], /n'est pas dans un dépôt Git : l'export de l'orchestrateur lit l'historique du projet/);
});

function cpExemple(p) {
  const source = join(RACINE, 'specs', 'generateur-skill-ticket', 'exemples', 'ABCDE-3620-champ', 'docs', 'demandes', 'ABCDE-3620');
  const cible = join(p, 'docs', 'demandes', 'ABCDE-3620');
  mkdirSync(cible, { recursive: true });
  for (const nom of readdirSync(source)) writeFileSync(join(cible, nom), readFileSync(join(source, nom)));
}

test('D12 : l\'export est incrémental et idempotent ; une ligne d\'écart ou un historique réécrits depuis l\'export l\'arrêtent', () => {
  const p = projet({ jusqua: 4 });
  const r1 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r1.erreurs, r1.ajoutees], [[], 5], 'trois événements du registre des concepts et deux lignes décidées ; la troisième attend');
  const [journal, tete] = [texteDe(p, JOURNAL), texteDe(p, TETE)];
  const r1b = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r1b.erreurs, r1b.ajoutees, texteDe(p, JOURNAL), texteDe(p, TETE)], [[], 0, journal, tete], 'rien de nouveau : journal et tête identiques, octet pour octet');
  commit(p, 'Revue : retraits, et l\'écart arbitré', '2026-11-06 09:00:00', { 'docs/c7e/concepts.json': sansPedagogie(entree('C_PERFORMANCE_001', 'experimental')), 'docs/c7e/registre-ecarts.md': ecarts(LIGNES[0], LIGNES[1], LIGNE_3_DECIDEE) });
  const r2 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r2.erreurs, r2.ajoutees, r2.total], [[], 3, 8]);
  assert.ok(texteDe(p, JOURNAL).startsWith(journal), 'les lignes déjà écrites restent');
  const ligne3 = enveloppes(p).find((x) => x.source.format === 'orchestrateur.ecarts/1' && x.source.numero === 3);
  assert.deepStrictEqual([ligne3.numero, ligne3.date], [6, '2026-11-05T09:00:00Z'], 'une ligne décidée après d\'autres enveloppes, plus récentes, prend la date de la dernière');
  assert.deepStrictEqual(enveloppes(p).at(-1).decision, { valeur: 'refusee', vise: 5 }, 'un retrait vise la proposition, exportée avant lui');
  assert.deepStrictEqual(verifierJournal(p, { sel: SEL_EPREUVE }), []);

  const complet = texteDe(p, JOURNAL);
  commit(p, 'Correction d\'une décision', '2026-11-07 09:00:00', { 'docs/c7e/registre-ecarts.md': ecarts([...LIGNES[0].slice(0, 4), `dérogation validée par ${RELECTEUR}`], LIGNES[1], LIGNE_3_DECIDEE) });
  const r3 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.ok(r3.erreurs.some((e) => /^docs\/c7e\/registre-ecarts\.md réécrit : la ligne 1 a changé depuis son export, ou n'est plus décidée : rien n'est exporté ; rétablis-la telle qu'elle a été exportée/.test(e)), r3.erreurs.join(' ; '));
  assert.equal(texteDe(p, JOURNAL), complet);

  git(p, 'reset', '-q', '--hard', 'HEAD~2');
  commit(p, 'Revue : promotion', '2026-11-06 09:00:00', { 'docs/c7e/concepts.json': avecDepart(entree('C_PERFORMANCE_001', 'validated')) });
  const r4 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.ok(r4.erreurs.includes('historique de docs/c7e/concepts.json réécrit, ou export lancé depuis une autre branche que celle de l\'intégration : l\'événement 4 n\'est plus celui qui a été exporté : rien n\'est exporté'), r4.erreurs.join(' ; '));
  assert.equal(texteDe(p, JOURNAL), complet);
});

test('D12 : une ligne sans décision, ou une dérogation sans le nom qui la valide, attend, et la ligne d\'exemple du modèle ne sort jamais', () => {
  const p = projet({ jusqua: 2 });
  commit(p, 'Écarts en attente', '2026-11-04 11:00:00', {
    'docs/c7e/registre-ecarts.md': ecarts(
      LIGNES[2],
      ['2026-11-04', 'ABCDE-3512', 'SC1.INV-1', 'liste sans pagination', 'dérogation'],
      ['2026-11-04', 'ABCDE-3512', 'D6.INV-1', 'commit de rétroaction sans observation', 'à voir avec le référent'],
      ['2026-11-04', 'ABCDE-3513', 'socle-back-front:SC2.INV-1', 'contrat changé \\| sans version', 'respecter : une version 2 de l\'API'],
      ['2026-11-04', 'ABCDE-3514', 'java:D99.INV-1', 'règle de la revue d\'architecture', 'respecter : la règle s\'applique'],
    ),
  });
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const xs = enveloppes(p).filter((x) => x.source.format === 'orchestrateur.ecarts/1');
  assert.deepStrictEqual(xs.map((x) => [x.source.numero, x.type, x.motif, x.invariant]), [
    [4, 'ecart', 'ecart-socle-back-front-sc2-inv-1', 'socle-back-front:SC2.INV-1'],
    [5, 'ecart', 'ecart-invariant-projet', undefined],
  ], 'la quatrième ligne, après celle d\'exemple, et la cinquième, dont l\'invariant n\'est défini nulle part dans le dépôt : il reste dans l\'instance');
  const e = lancer('etat', '--projet', p);
  assert.match(e.sortie, /^en attente d'export : inconnu, sans le sel de l'instance$/m, 'sans le sel, l\'état ne compte pas les enregistrements en attente');
});

test('D12 : ligne de commande, codes de sortie', () => {
  const p = projet();
  assert.equal(lancer('exporter', '--projet', p).code, 0);
  const e = lancer('etat', '--projet', p);
  assert.equal(e.code, 0, e.erreur);
  assert.match(e.sortie, /^docs\/c7e\/observations-orchestrateur-c7e\.jsonl : 8 enveloppes, la dernière datée 2026-11-06T09:00:00Z$/m);
  assert.match(e.sortie, /par ordre et niveau : OC1 N1 2 · OC1 humain 1 · OC2 N2 1 · OC2 humain 4$/m);
  assert.match(e.sortie, /^en attente d'export : 0$/m);
  assert.match(lancer('verifier', '--projet', p).sortie, /^journal intact : 8 enveloppes/);
  assert.equal(lancer('exporter', '--inconnu').code, 2);
  assert.equal(lancer('exporter', '--projet', p, '--sel', SEL_EPREUVE).code, 2, 'le sel ne passe jamais en argument');
  assert.equal(lancer('publier', '--projet', p).code, 2);
  writeFileSync(join(p, TETE), '{}\n');
  assert.equal(lancer('verifier', '--projet', p).code, 1);
  assert.equal(lancer('exporter', '--projet', p).code, 1);
});

// ---- Socle d'observation, appliqué à l'orchestrateur ----

test('SO1 : chaque événement des deux registres déclare son ordre et son niveau ; jamais OC3', () => {
  const p = projet();
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const vue = enveloppes(p).map((x) => [x.numero, x.source.format.split('.')[1], x.source.numero, x.type, x.ordre, x.niveau, x.sujet, x.nature, x.motif, x.invariant ?? null, x.decision ?? null]);
  assert.deepStrictEqual(vue, [
    [1, 'concepts/1', 1, 'proposition', 'OC2', 'N2', 'agent:orchestrateur-c7e', 'proposed', 'concept-performance', null, null],
    [2, 'ecarts/1', 1, 'ecart', 'OC1', 'N1', 'agent:orchestrateur-c7e', 'respecter', 'ecart-java-d4-inv-1', 'java:D4.INV-1', null],
    [3, 'ecarts/1', 2, 'derogation', 'OC1', 'humain', 'referent', 'derogation', 'ecart-invariant-projet', null, null],
    [4, 'ecarts/1', 3, 'ecart', 'OC1', 'N1', 'agent:orchestrateur-c7e', 'respecter', 'ecart-orchestrateur-c7e-d8-inv-2', 'orchestrateur-c7e:D8.INV-2', null],
    [5, 'concepts/1', 2, 'decision', 'OC2', 'humain', 'referent', 'experimental', 'concept-performance', null, { valeur: 'retenue', vise: 1 }],
    [6, 'concepts/1', 3, 'proposition', 'OC2', 'humain', 'developpeur', 'proposed', 'concept-securite', null, null],
    [7, 'concepts/1', 4, 'decision', 'OC2', 'humain', 'referent', 'retire', 'concept-pedagogie', null, null],
    [8, 'concepts/1', 5, 'decision', 'OC2', 'humain', 'referent', 'retire', 'concept-securite', null, { valeur: 'refusee', vise: 6 }],
  ]);
  for (const x of enveloppes(p)) assert.notEqual(x.ordre, 'OC3');
  const retrograde = traduireConcept({ date: '2026-11-09T09:00:00Z', id: 'C_PERFORMANCE_001', sorte: 'statut', statut: 'experimental', avant: 'validated', n: 6 }, { sel: SEL_EPREUVE, depart: conceptsDeDepart(), numeroDeProposition: () => 1 });
  assert.deepStrictEqual([retrograde.type, retrograde.nature, retrograde.decision], ['decision', 'experimental', { valeur: 'amendee', vise: 1 }], 'une rétrogradation porte la valeur amendee');
});

test('SO1 : une entrée proposée par un commit de second ordre sort au niveau N2, même apportée par une fusion ; une autre au niveau humain', () => {
  const p = depot();
  commit(p, 'ABCDE-3500 : [É0-C7E] chore(c7e): installer l\'orchestrateur', '2026-11-02 09:00:00', { 'docs/c7e/concepts.json': avecDepart(), 'docs/c7e/registre-ecarts.md': `${MODELE}\n` });
  git(p, 'checkout', '-q', '-b', 'feat/ABCDE-3512-chargement');
  commit(p, 'ABCDE-3512 : [É7-C7E] docs(c7e): proposer l\'évaluation d\'un index pour toute colonne filtrée', '2026-11-03 10:00:00', { 'docs/c7e/concepts.json': avecDepart(entree('C_PERFORMANCE_001', 'proposed')) });
  git(p, 'checkout', '-q', 'main');
  commit(p, 'Base de connaissances', '2026-11-03 11:00:00', { 'docs/c7e/connaissances.md': '# Connaissances\n' });
  fusion(p, 'feat/ABCDE-3512-chargement', '2026-11-04 09:00:00');
  git(p, 'checkout', '-q', '-b', 'feat/ABCDE-3513-securite');
  commit(p, 'ABCDE-3513 : docs(c7e): proposer une revue de sécurité', '2026-11-05 10:00:00', { 'docs/c7e/concepts.json': avecDepart(entree('C_PERFORMANCE_001', 'proposed'), entree('C_SECURITE_001', 'proposed')) });
  git(p, 'checkout', '-q', 'main');
  commit(p, 'Base de connaissances, suite', '2026-11-05 11:00:00', { 'docs/c7e/connaissances.md': '# Connaissances\n\n- une convention\n' });
  fusion(p, 'feat/ABCDE-3513-securite', '2026-11-06 09:00:00');
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  assert.deepStrictEqual(enveloppes(p).map((x) => [x.date, x.type, x.motif, x.ordre, x.niveau, x.sujet]), [
    ['2026-11-04T09:00:00Z', 'proposition', 'concept-performance', 'OC2', 'N2', 'agent:orchestrateur-c7e'],
    ['2026-11-06T09:00:00Z', 'proposition', 'concept-securite', 'OC2', 'humain', 'developpeur'],
  ], 'datées par la fusion, qui les porte sur la branche d\'intégration');
});

test('SO1 : une enveloppe au schéma ouvert, hors liste ou incomplète est refusée, et une source illisible n\'écrit rien', () => {
  const p = projet();
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const x = enveloppes(p)[1];
  assert.deepStrictEqual(controlerEnveloppe(x), []);
  const cas = [
    [{ ...x, texte: 'un commentaire' }, /champ inconnu texte/],
    [{ ...x, nature: 'avis' }, /nature « avis » hors de la liste/],
    [{ ...x, sujet: RELECTEUR }, /sujet « Jean Dupont » hors de la liste/],
    [{ ...x, ancre: { nature: 'concept', ref: 'C_PERFORMANCE_001' } }, /ancre\.ref : une empreinte salée, ou l'identifiant d'un concept du registre de départ/],
    [{ ...x, source: { ...x.source, journal: 'a'.repeat(64) } }, /source\.journal : absent/],
    [{ ...x, preuve: { nature: 'commit', ref: 'a'.repeat(64) } }, /preuve : aucune correspondance de l'orchestrateur n'en porte/],
    [{ ...x, mesure: { nom: 'delai-decision', valeur: 60 } }, /mesure : aucune correspondance des registres de l'orchestrateur n'en porte/],
    [{ ...x, ancre: { nature: 'campagne', ref: 'a'.repeat(64) } }, /ancre\.nature « campagne » : seulement pour une enveloppe de campagne/],
    [{ ...x, ordre: 'OC3' }, /aucun système n'émet OC3/],
  ];
  for (const [y, motif] of cas) assert.ok(controlerEnveloppe(y).some((e) => motif.test(e)), `${motif} : ${controlerEnveloppe(y).join(' ; ')}`);
  const q = projet({ jusqua: 2 });
  commit(q, 'Écart mal daté', '2026-11-04 11:00:00', { 'docs/c7e/registre-ecarts.md': ecarts(['04/11/2026', 'ABCDE-3512', 'D6.INV-3', 'contradiction', 'respecter : arbitré']) });
  const r = lancer('exporter', '--projet', q);
  assert.equal(r.code, 1);
  assert.match(r.erreur, /^REFUS {2}source illisible, docs\/c7e\/registre-ecarts\.md, ligne 1 : date « 04\/11\/2026 » : AAAA-MM-JJ : rien n'est exporté$/m);
  assert.deepStrictEqual([existsSync(join(q, JOURNAL)), existsSync(join(q, '.git', 'agent2prompt', 'sel'))], [false, false]);
});

test('SO2 : un journal altéré à la main se relève, jusqu\'à sa dernière ligne, et refuse tout ajout', () => {
  const cas = [
    ['ligne réécrite', (l) => l.map((x, i) => (i === 2 ? x.replace('"OC1"', '"OC2"').replace('"humain"', '"N2"') : x)), /^ligne 4 : empreinte du précédent fausse/],
    ['dernière ligne réécrite', (l) => l.map((x, i) => (i === l.length - 1 ? x.replace('"retire"', '"validated"') : x)), /la dernière ligne, n° 8, a été réécrite$/],
    ['dernière ligne supprimée', (l) => l.slice(0, -1), /annonce la ligne 8, le journal s'arrête à la ligne 7/],
  ];
  for (const [quoi, alterer, motif] of cas) {
    const p = projet({ jusqua: 4 });
    commit(p, 'Revue : retraits, et l\'écart arbitré', '2026-11-06 09:00:00', { 'docs/c7e/concepts.json': sansPedagogie(entree('C_PERFORMANCE_001', 'experimental')), 'docs/c7e/registre-ecarts.md': ecarts(LIGNES[0], LIGNES[1], LIGNE_3_DECIDEE) });
    assert.equal(exporter({ projet: p, sel: SEL_EPREUVE }).ajoutees, 8);
    const alteres = alterer(texteDe(p, JOURNAL).trim().split('\n'));
    writeFileSync(join(p, JOURNAL), `${alteres.join('\n')}\n`);
    assert.ok(verifierJournal(p).some((e) => motif.test(e)), `${quoi} : ${verifierJournal(p).join(' ; ')}`);
    commit(p, 'Une proposition de plus', '2026-11-08 09:00:00', { 'docs/c7e/concepts.json': sansPedagogie(entree('C_PERFORMANCE_001', 'experimental'), entree('C_TRACE_001', 'proposed')) });
    const r = exporter({ projet: p, sel: SEL_EPREUVE });
    assert.ok(r.erreurs.length > 0 && r.erreurs.every((e) => /^journal altéré, .* : rien n'est exporté$/.test(e)), `${quoi} : ${r.erreurs.join(' ; ')}`);
    assert.equal(texteDe(p, JOURNAL), `${alteres.join('\n')}\n`);
  }
});

test('SO3 : aucun texte, aucun nom, aucune clé de ticket en clair ; seuls les concepts du registre de départ sortent en clair', () => {
  const p = projet();
  const r = lancer('exporter', '--projet', p);
  assert.equal(r.code, 0, r.erreur);
  const exporte = texteDe(p, JOURNAL) + texteDe(p, TETE);
  for (const v of [RELECTEUR, 'Dupont', 'ABCDE', 'C_PERFORMANCE_001', 'C_SECURITE_001', 'changeset', 'contradiction', 'rollback', 'meso-contrats', 'Revue', 'index']) assert.ok(!exporte.includes(v), `en clair : « ${v} »`);
  assert.ok(exporte.includes('"ref":"C_PEDAGOGIE_001"'), 'un concept du registre de départ sort en clair');
  assert.equal(enveloppes(p)[0].ancre.ref, empreinteSalee(readFileSync(join(repertoireGitCommun(p), SEL), 'utf8').trim(), 'C_PERFORMANCE_001'));
  const sel = readFileSync(join(repertoireGitCommun(p), SEL), 'utf8').trim();
  assert.ok(!exporte.includes(sel) && !`${r.sortie}${r.erreur}`.includes(sel), 'le sel ne sort ni ne s\'affiche');
  const valeurs = [];
  const collecter = (v) => (typeof v === 'string' ? valeurs.push(v) : v && typeof v === 'object' && Object.values(v).forEach(collecter));
  enveloppes(p).forEach(collecter);
  for (const v of valeurs) assert.doesNotMatch(v, /\s/, `« ${v} » : aucune phrase`);
});

test('SO4 : l\'export traduit sans modifier ses sources ; même historique, même sel : même journal, octet pour octet', () => {
  const [p, q] = [projet(), projet()];
  const avant = git(p, 'log', '--format=%H %s');
  for (const x of [p, q]) assert.deepStrictEqual(exporter({ projet: x, sel: SEL_EPREUVE, version: '3.7.0' }).erreurs, []);
  assert.equal(git(p, 'log', '--format=%H %s'), avant, 'l\'historique reste tel quel');
  assert.equal(texteDe(p, JOURNAL), texteDe(q, JOURNAL), 'deux projets de même historique, deux journaux identiques');
  assert.equal(texteDe(p, TETE), texteDe(q, TETE));
  const cles = enveloppes(p).map((x) => `${x.source.format}|${x.source.numero}`);
  assert.equal(new Set(cles).size, cles.length, 'une enveloppe par événement ou par ligne');
});

// ---- Spécification ----

test('spécification : chaque invariant de D12, et chaque invariant du socle épinglé, a sa ligne de recette ; le schéma de l\'outil est celui du socle', () => {
  const module = lire(join(SPEC, 'modules', 'observation', 'SKILL.md'));
  assert.match(module, /^status: active$/m);
  const definis = [...ENTREE.matchAll(/^- \*\*(D12\.INV-\d+)\*\* : /gm)].map((m) => m[1]);
  assert.deepStrictEqual(definis, ['D12.INV-1', 'D12.INV-2', 'D12.INV-3', 'D12.INV-4']);
  const partage = MANIFESTE.shared.find((s) => s.from === 'specs/socle-observation/SKILL.md');
  assert.ok(partage, 'le socle d\'observation est inclus');
  assert.ok(MANIFESTE.references.some((r) => r.name === 'socle-observation' && r.version === partage.version), 'et référencé à la même version');
  const socle = lire(sourcePartagee(partage));
  const attendus = [...definis, ...[...socle.matchAll(/^- \*\*(SO\d+\.INV-\d+)\*\* : /gm)].map((m) => `socle-observation:${m[1]}`)];
  const source = lire(join(ICI, 'observation.test.mjs')).replace(/\\'/g, '\'');
  for (const id of attendus) {
    const ligne = module.split('\n').find((l) => l.startsWith(`| ${id} | `));
    assert.ok(ligne, `${id} : aucune ligne de recette`);
    const titres = [...ligne.matchAll(/« ([^»]+?) »/g)].map((m) => m[1]);
    assert.ok(titres.length > 0, `${id} : aucun test cité`);
    for (const t of titres) assert.ok(source.includes(t), `${id} : aucun test intitulé « ${t} »`);
  }
  const { fichiers } = assembler(SPEC);
  assert.ok(fichiers.every((f) => !/^(?:outils|tests)\//.test(f.rel)), 'la transmission ne porte ni l\'outil d\'export ni sa recette : l\'IA locale ne peut pas exporter d\'elle-même');
  assert.match(module, /node <dépôt>\/specs\/orchestrateur-c7e\/outils\/observation\.mjs exporter/, 'le module donne la commande, que le développeur lance depuis le clone');
  const table = /^### 3\.1[^\n]*\n([\s\S]*?)(?=\n### )/m.exec(socle)[1];
  const champs = [...table.matchAll(/^\| `([a-z]+)` \| (oui|non) \|/gm)].map((m) => ({ champ: m[1], requis: m[2] === 'oui' }));
  assert.deepStrictEqual(champs.map((c) => c.champ), CHAMPS_ENVELOPPE);
  assert.deepStrictEqual(champs.filter((c) => c.requis).map((c) => c.champ), REQUIS_ENVELOPPE);
});

// ---- D12, depuis 3.10.0 : les campagnes de mesure closes ----

const EVALUATRICE = 'Évaluatrice d\'épreuve';
const TRAITANT = 'Développeur d\'épreuve';
const ici = (nom, rel = '') => `${CAMPAGNES}/${nom}${rel}`;

/** Un plan de `n` paires, ratifié le 2026-12-01 et scellé : tickets ABC-1 à ABC-2n, l'impair traité avec la méthode. */
function planRatifie(nom, n) {
  const plan = {
    format: FORMAT_CAMPAGNE, nom, methode: '3.9.0', traitants: [{ nom: TRAITANT }, { modele: 'modele-a' }],
    paires: Array.from({ length: n }, (_, i) => ({ id: `P${String(i + 1).padStart(2, '0')}`, avec: `ABC-${2 * i + 1}`, sans: `ABC-${2 * i + 2}`, complexite: 'moyenne', criticite: 'haute' })),
  };
  return `${JSON.stringify({ ...plan, ratification: { par: TRAITANT, date: '2026-12-01', empreinte: empreinteDuPlan(plan) } }, null, 2)}\n`;
}

/**
 * Les évaluations de `n` paires d'une campagne, fichier → texte : la méthode devant en Q, sauf à la paire 10 ; en
 * R, la base devant aux paires 2 et 4, la méthode à la paire 6, égalité ailleurs, et R non défini sans la méthode à
 * la paire 3. Les paires impaires évaluées par une personne, les autres par un modèle ; dates du 2 au 4 décembre.
 */
function evaluationsDe(nom, n, { premiere = 1 } = {}) {
  const res = {};
  for (let i = premiere; i < premiere + n; i++) {
    const id = `P${String(i).padStart(2, '0')}`;
    const personne = i % 2 === 1;
    const qualite = i === 10 ? ['5/10', '9/10'] : ['9/10', '5/10'];
    const risques = { 3: ['3/5', '0/0'], 2: ['2/5', '4/5'], 4: ['2/5', '4/5'], 6: ['4/5', '2/5'] }[i] ?? ['3/5', '3/5'];
    [['avec', 2 * i - 1], ['sans', 2 * i]].forEach(([condition, k], c) => {
      const entete = {
        format: FORMAT_EVALUATION, campagne: nom, paire: id, ticket: `ABC-${k}`, condition, date: `2026-12-0${2 + (i % 3)}`,
        evaluateur: personne ? 'evaluateur' : 'observateur-externe', ...(personne ? { nom: EVALUATRICE } : { modele: 'modele-b' }),
        conventions: qualite[c], 'cas-limites': qualite[c], dependances: risques[c],
      };
      res[ici(nom, `/evaluations/ABC-${k}.md`)] = `---\n${Object.entries(entete).map(([cle, v]) => `${cle}: ${v}`).join('\n')}\n---\n\n## Constats\n\n- Le ticket ABC-${k} est revu ligne à ligne par ${personne ? EVALUATRICE : 'modele-b'}.\n`;
    });
  }
  return res;
}

/** Le résultat que regénère l'outil de la campagne, écrite sur le disque du projet. */
const resultatDe = (p, nom) => texteDuResultat(mesurer({ projet: p, campagne: nom }));

/** Le projet d'épreuve, puis une campagne close, `essai`, de onze paires, et une en cours, `suite`, de trois sur dix. */
function projetAvecCampagnes({ resultat = true } = {}) {
  const p = projet();
  commit(p, 'Campagne essai : plan ratifié', '2026-12-01 09:00:00', { [ici('essai', '/plan.json')]: planRatifie('essai', 11) });
  commit(p, 'Campagne essai : évaluations', '2026-12-04 18:00:00', evaluationsDe('essai', 11));
  if (resultat) commit(p, 'Campagne essai : résultat', '2026-12-05 09:00:00', { [ici('essai', '/resultat.md')]: resultatDe(p, 'essai') });
  commit(p, 'Campagne suite : plan et premières évaluations', '2026-12-06 09:00:00', {
    [ici('suite', '/plan.json')]: planRatifie('suite', 10),
    ...Object.fromEntries(Object.entries(evaluationsDe('suite', 3)).map(([k, v]) => [k, v.replace('campagne: essai', 'campagne: suite')])),
  });
  return p;
}

const deCampagne = (x) => [FORMAT_EVALUATION, FORMAT_RESULTAT].includes(x.source.format);

test('D12 : une campagne close sort d\'un bloc, évaluations puis verdicts, à la version de la méthode évaluée ; une campagne en cours ne laisse rien voir de ses signes', () => {
  const p = projetAvecCampagnes();
  const r = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual(r.erreurs, []);
  const xs = enveloppes(p).filter(deCampagne);
  const journal = empreinteSalee(SEL_EPREUVE, 'essai');
  // Vingt-deux tickets, deux indicateurs chacun, sauf R sans la méthode à la paire 3 ; puis les deux verdicts.
  assert.equal(xs.length, 43 + 2);
  assert.ok(xs.every((x) => x.source.journal === journal && x.ancre.nature === 'campagne' && x.ancre.ref === journal), 'la campagne essai seule, par l\'empreinte salée de son nom');
  assert.ok(xs.every((x) => x.systeme.nom === 'orchestrateur-c7e' && x.systeme.version === '3.9.0'), 'à la version de la méthode évaluée');
  const evaluations = xs.slice(0, 43);
  const verdicts = xs.slice(43);
  assert.ok(evaluations.every((x) => x.source.format === FORMAT_EVALUATION && x.type === 'observation' && x.ordre === 'OC2' && x.cible === 'instance'));
  assert.deepStrictEqual(evaluations.map((x) => `${x.source.numero}${x.motif.slice(-1)}`), Array.from({ length: 22 }, (_, k) => k + 1).flatMap((k) => (k === 6 ? ['6q'] : [`${k}q`, `${k}r`])), 'dans l\'ordre du plan, Q avant R, sans l\'indicateur non défini');
  for (const x of evaluations) {
    const k = x.source.numero;
    const i = Math.ceil(k / 2);
    assert.equal(x.nature, k % 2 === 1 ? 'avec' : 'sans');
    assert.deepStrictEqual([x.sujet, x.niveau], i % 2 === 1 ? ['evaluateur', 'humain'] : ['observateur-externe', 'N3'], `ticket ${k}`);
  }
  const lu = mesurer({ projet: p, campagne: 'essai' });
  const parTicket = (k) => {
    const texte = readFileSync(join(p, ...ici('essai', `/evaluations/ABC-${k}.md`).split('/')), 'utf8');
    const comptes = (cle) => /(\d+)\/(\d+)/.exec(new RegExp(`^${cle}: (.+)$`, 'm').exec(texte)[1]).slice(1).map(Number);
    const [cn, cd] = comptes('conventions');
    const [ln, ld] = comptes('cas-limites');
    const [dn, dd] = comptes('dependances');
    return indicateurs({ comptes: { conventions: { n: cn, d: cd }, 'cas-limites': { n: ln, d: ld }, dependances: { n: dn, d: dd } } });
  };
  for (const x of evaluations) assert.deepStrictEqual(x.mesure, { nom: 'milliemes', valeur: milliemes(parTicket(x.source.numero)[x.motif === 'valeur-q' ? 'Q' : 'R']) }, `ticket ${x.source.numero}, ${x.motif}`);
  assert.deepStrictEqual(verdicts.map((x) => [x.source.format, x.source.numero, x.motif, x.nature, x.sujet, x.niveau, x.cible, x.mesure.valeur]), [
    [FORMAT_RESULTAT, 1, 'valeur-q', lu.indicateurs.Q.verdict, 'agent:orchestrateur-c7e', 'N2', 'specification', lu.indicateurs.Q.evaluees],
    [FORMAT_RESULTAT, 2, 'valeur-r', lu.indicateurs.R.verdict, 'agent:orchestrateur-c7e', 'N2', 'specification', lu.indicateurs.R.evaluees],
  ]);
  assert.deepStrictEqual([lu.indicateurs.Q.verdict, lu.indicateurs.R.verdict], ['observe', 'non-observe'], 'la campagne d\'épreuve conclut sur les deux natures utiles');
  assert.ok(verdicts.every((x) => x.date === '2026-12-04T00:00:00Z'), 'datés de la dernière évaluation');
  // Avant toute borne par la ligne précédente : la dernière évaluation, pas la première ni celle de la dernière paire.
  const close = campagnesCommitees(p).find((c) => c.nom === 'essai');
  assert.deepStrictEqual(traduireCampagne(close, { sel: SEL_EPREUVE }).slice(-2).map((x) => x.date), ['2026-12-04T00:00:00Z', '2026-12-04T00:00:00Z']);
  // Rien de la campagne en cours : ni évaluation, ni signe ; l'état la dit en cours.
  assert.ok(!enveloppes(p).some((x) => x.source.journal === empreinteSalee(SEL_EPREUVE, 'suite')));
  // Sans le sel dans ce clone, l'état dit chaque campagne, sans savoir laquelle est exportée.
  assert.deepStrictEqual(etat(p).campagnes, [{ nom: 'essai', etat: 'close' }, { nom: 'suite', etat: 'en-cours', evaluees: 3, paires: 10 }]);
  const e = lancer('etat', '--projet', p);
  assert.equal(e.code, 0, e.erreur);
  assert.match(e.sortie, /^campagnes : essai close ; suite en cours, 3 paires évaluées sur 10$/m);
  assert.deepStrictEqual(verifierJournal(p, { sel: SEL_EPREUVE }), []);
});

test('D12 : une campagne sort une fois close, son résultat écrit et commité ; l\'état dit celles en cours et celles exportées', () => {
  const p = projetAvecCampagnes({ resultat: false });
  const r1 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual(r1.erreurs, []);
  assert.ok(!enveloppes(p).some(deCampagne), 'toutes ses paires évaluées, mais sans résultat : la campagne attend');
  const lu = lireSel(p);
  assert.equal(lu.sel, null, 'le sel d\'épreuve est passé en option');
  commit(p, 'Campagne essai : résultat', '2026-12-07 09:00:00', { [ici('essai', '/resultat.md')]: resultatDe(p, 'essai') });
  const r2 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r2.erreurs, r2.ajoutees], [[], 45]);
  const r3 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r3.erreurs, r3.ajoutees], [[], 0], 'une campagne exportée ne sort pas deux fois');
  // Un plan commité sans sa ratification : la campagne ne sort pas, et n'arrête rien.
  const brouillon = JSON.parse(planRatifie('brouillon', 10));
  delete brouillon.ratification;
  commit(p, 'Campagne brouillon : plan à ratifier', '2026-12-08 09:00:00', { [ici('brouillon', '/plan.json')]: `${JSON.stringify(brouillon, null, 2)}\n` });
  const r4 = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r4.erreurs, r4.ajoutees], [[], 0], 'un plan non ratifié attend');
  // L'état, avec le sel du clone : la campagne close exportée, celle en cours avec son avancement, le plan à ratifier.
  const commun = repertoireGitCommun(p);
  mkdirSync(join(commun, 'agent2prompt'), { recursive: true });
  writeFileSync(join(commun, SEL), `${SEL_EPREUVE}\n`);
  assert.deepStrictEqual(etat(p).campagnes, [{ nom: 'brouillon', etat: 'non-ratifiee' }, { nom: 'essai', etat: 'close', exportee: true }, { nom: 'suite', etat: 'en-cours', evaluees: 3, paires: 10 }]);
  const e = lancer('etat', '--projet', p);
  assert.match(e.sortie, /^campagnes : brouillon plan non ratifié ; essai close, exportée ; suite en cours, 3 paires évaluées sur 10$/m);
  assert.match(e.sortie, /^en attente d'export : 0$/m);
});

test('D12 : rien d\'une campagne ne sort en clair, ni clé de ticket, ni paire, ni nom ou modèle d\'évaluateur, ni nom de campagne', () => {
  const p = projetAvecCampagnes();
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const texte = texteDe(p, JOURNAL);
  for (const motif of [/ABC-\d/, /"P\d\d"/, /Évaluatrice/, /modele-[ab]/, /essai|suite/, /Développeur/, /revu ligne à ligne/, /moyenne|haute/]) assert.doesNotMatch(texte, motif, `${motif} en clair dans le journal`);
  for (const x of enveloppes(p).filter(deCampagne)) {
    assert.deepStrictEqual(controlerEnveloppe(x), []);
    for (const k of ['invariant', 'decision', 'profondeur', 'preuve']) assert.equal(x[k], undefined, `${k} : aucune enveloppe de campagne n'en porte`);
  }
});

test('D12 : une campagne exportée qui change ensuite, ou une campagne fautive, arrêtent l\'export, sans rien écrire', () => {
  const p = projetAvecCampagnes();
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const complet = texteDe(p, JOURNAL);
  // Une évaluation réécrite, et le résultat regénéré avec elle : la campagne a changé depuis son export.
  const chemin = ici('essai', '/evaluations/ABC-1.md');
  const evaluation = lire(join(p, ...chemin.split('/'))).replace('conventions: 9/10', 'conventions: 8/10');
  writeFileSync(join(p, ...chemin.split('/')), evaluation);
  commit(p, 'Campagne essai : évaluation corrigée', '2026-12-08 09:00:00', { [chemin]: evaluation, [ici('essai', '/resultat.md')]: resultatDe(p, 'essai') });
  const r = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.ok(r.erreurs.includes('docs/c7e/campagnes/essai réécrite depuis son export : rien n\'est exporté ; une campagne exportée ne change plus'), r.erreurs.join(' ; '));
  assert.equal(texteDe(p, JOURNAL), complet);
  // Une campagne fautive, ici une évaluation avant la ratification de son plan : une source illisible.
  const q = projetAvecCampagnes();
  const fautive = ici('suite', '/evaluations/ABC-1.md');
  commit(q, 'Campagne suite : évaluation mal datée', '2026-12-09 09:00:00', { [fautive]: lire(join(q, ...fautive.split('/'))).replace('date: 2026-12-03', 'date: 2026-11-30') });
  const f = lancer('exporter', '--projet', q);
  assert.equal(f.code, 1);
  assert.match(f.erreur, /^REFUS {2}source illisible, docs\/c7e\/campagnes\/suite\/evaluations\/ABC-1\.md : date 2026-11-30 : avant la ratification du plan, le 2026-12-01 : rien n'est exporté$/m);
  assert.deepStrictEqual([existsSync(join(q, JOURNAL)), existsSync(join(q, '.git', 'agent2prompt', 'sel'))], [false, false]);
});

test('D12 : une enveloppe de campagne suit la correspondance fermée du socle, section 6.9', () => {
  const p = projetAvecCampagnes();
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const xs = enveloppes(p).filter(deCampagne);
  const evaluation = xs.find((x) => x.sujet === 'evaluateur');
  const verdict = xs.find((x) => x.source.format === FORMAT_RESULTAT);
  const cas = [
    [{ ...evaluation, niveau: 'N3' }, /niveau N3 : humain pour le sujet evaluateur/],
    [{ ...evaluation, sujet: 'developpeur' }, /sujet « developpeur » : evaluateur, une personne, ou observateur-externe, un modèle/],
    [{ ...evaluation, nature: 'observe' }, /nature « observe » : la condition d'une évaluation, avec ou sans/],
    [{ ...evaluation, cible: 'specification' }, /cible : instance, pour une évaluation/],
    [{ ...evaluation, mesure: { nom: 'milliemes', valeur: 1001 } }, /mesure : \{ nom: milliemes, valeur : un entier de 0 à 1000 \}/],
    [{ ...evaluation, motif: 'valeur-v' }, /motif « valeur-v » : valeur-q ou valeur-r, pour une campagne/],
    [{ ...evaluation, ancre: { nature: 'campagne', ref: 'b'.repeat(64) } }, /ancre : la campagne/],
    [{ ...evaluation, invariant: 'orchestrateur-c7e:D7.INV-1' }, /invariant : aucune enveloppe de campagne n'en porte/],
    [{ ...verdict, niveau: 'N3' }, /sujet et niveau : agent:orchestrateur-c7e, N2, pour un verdict/],
    [{ ...verdict, nature: 'avec' }, /nature « avec » : un verdict, observe, non-observe, contraire, indecidable/],
    [{ ...verdict, cible: 'instance' }, /cible : specification, pour un verdict/],
    [{ ...verdict, source: { ...verdict.source, numero: 3 } }, /source\.numero : 1 pour le verdict de Q, 2 pour celui de R/],
    [{ ...verdict, type: 'decision' }, /une enveloppe de campagne est une observation, à l'ordre OC2/],
    [{ ...verdict, mesure: undefined }, /mesure : \{ nom: paires-evaluees, valeur : un entier positif ou nul \}/],
  ];
  for (const [y, motif] of cas) assert.ok(controlerEnveloppe(y).some((e) => motif.test(e)), `${motif} : ${controlerEnveloppe(y).join(' ; ')}`);
  // Deux projets construits de même, avec le même sel, donnent le même journal, octet pour octet.
  const q = projetAvecCampagnes();
  assert.deepStrictEqual(exporter({ projet: q, sel: SEL_EPREUVE }).erreurs, []);
  assert.equal(texteDe(q, JOURNAL), texteDe(p, JOURNAL));
});

// ---- Refus de la garde, réponses et kits (D13, depuis 3.11.0 ; socle, sections 6.4 et 6.10) ----

const TICKET_ACCEPTABLE = 'ABCDE-3700';
const REFUS_DOCKER = ['2026-11-30', TICKET_ACCEPTABLE, 'socle-acceptable:SA2.INV-1', 'refus commandes : docker', 'refus'];
const REFUS_PROJET = ['2026-11-30', TICKET_ACCEPTABLE, 'MC-8.1', 'refus ecriture : migrations', 'refus'];
const reponse = (n, decision, date = '2026-12-01') => [date, TICKET_ACCEPTABLE, n === 1 ? 'socle-acceptable:SA2.INV-1' : 'MC-8.1', `réponse au refus de la ligne ${n}`, decision];
const duFormat = (p, format) => lireJournal(p).enveloppes.filter((x) => x.source.format === format);
/** Un projet installé, dont le registre des écarts porte `lignes`, et, s'il est donné, le registre des kits. */
function projetAcceptable(lignes, kits = null) {
  const p = depot();
  commit(p, 'installer', '2026-11-29 09:00:00', { 'docs/c7e/concepts.json': avecDepart(), 'docs/c7e/registre-ecarts.md': ecarts(...lignes), ...(kits ? { 'docs/c7e/registre-kits.md': kits } : {}) });
  return p;
}

test('D12 : un refus de la garde et sa réponse s\'exportent selon la section 6.4 du socle ; le refus sort dès sa ligne, sa réponse plus tard', () => {
  const p = projetAcceptable([REFUS_DOCKER, REFUS_PROJET]);
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const [docker, projetRefus] = duFormat(p, 'orchestrateur.ecarts/1');
  const ancre = { nature: 'ticket', ref: empreinteSalee(SEL_EPREUVE, TICKET_ACCEPTABLE) };
  assert.deepStrictEqual(
    [docker.type, docker.ordre, docker.niveau, docker.sujet, docker.nature, docker.motif, docker.invariant, docker.cible, docker.ancre, docker.decision],
    ['refus', 'OC1', 'N1', 'agent:orchestrateur-c7e', 'commandes', 'refus-commandes', 'socle-acceptable:SA2.INV-1', 'specification', ancre, undefined],
  );
  assert.deepStrictEqual([projetRefus.type, projetRefus.nature, projetRefus.motif, projetRefus.invariant, projetRefus.cible], ['refus', 'ecriture', 'refus-ecriture', undefined, 'instance'], 'une règle du projet reste dans l\'instance');
  // Les réponses, commitées plus tard, s'ajoutent et visent l'enveloppe de leur refus.
  commit(p, 'répondre aux refus', '2026-12-01 09:00:00', { 'docs/c7e/registre-ecarts.md': ecarts(REFUS_DOCKER, REFUS_PROJET, reponse(1, `faux refus déclaré par ${RELECTEUR} : docker ps ne fait que lister`), reponse(2, `dérogation validée par ${RELECTEUR} : base locale d'essai`)) });
  const r = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.deepStrictEqual([r.erreurs, r.ajoutees], [[], 2]);
  const [, , faux, derogation] = duFormat(p, 'orchestrateur.ecarts/1');
  assert.deepStrictEqual(
    [faux.type, faux.niveau, faux.sujet, faux.nature, faux.motif, faux.invariant, faux.cible, faux.decision],
    ['decision', 'humain', 'referent', 'faux-refus', 'refus-commandes', 'socle-acceptable:SA2.INV-1', 'specification', { valeur: 'refusee', vise: docker.numero }],
  );
  assert.deepStrictEqual(
    [derogation.type, derogation.nature, derogation.motif, derogation.invariant, derogation.cible, derogation.decision],
    ['derogation', 'derogation', 'refus-ecriture', undefined, 'instance', { valeur: 'amendee', vise: projetRefus.numero }],
  );
  // Ni l'objet refusé, ni la règle du projet, ni le nom, ni le motif, ni la clé du ticket ne sortent.
  const texte = lire(join(p, JOURNAL));
  for (const mot of ['docker', 'migrations', 'MC-8.1', RELECTEUR, 'base locale', TICKET_ACCEPTABLE]) assert.ok(!texte.includes(mot), mot);
  assert.equal(exporter({ projet: p, sel: SEL_EPREUVE }).ajoutees, 0);
  // Un refus et sa réponse commités ensemble sortent du même export : la réponse vise l'enveloppe du refus.
  const q = projetAcceptable([REFUS_DOCKER, reponse(1, `faux refus déclaré par ${RELECTEUR} : lister`)]);
  assert.deepStrictEqual(exporter({ projet: q, sel: SEL_EPREUVE }).erreurs, []);
  const [refusQ, reponseQ] = duFormat(q, 'orchestrateur.ecarts/1');
  assert.deepStrictEqual(reponseQ.decision, { valeur: 'refusee', vise: refusQ.numero });
});

test('D12 : une réponse qui ne vise pas un refus, une seconde réponse, ou une dérogation à une règle du dépôt rendent la source fautive, et rien n\'est écrit', () => {
  const cas = [
    [[REFUS_DOCKER, reponse(5, `faux refus déclaré par ${RELECTEUR} : non`)], /ligne 2 : réponse au refus de la ligne 5, qui n'est pas un refus antérieur/],
    [[REFUS_DOCKER, reponse(1, `faux refus déclaré par ${RELECTEUR} : un`), reponse(1, `faux refus déclaré par ${RELECTEUR} : deux`)], /ligne 3 : le refus de la ligne 1 a déjà sa réponse/],
    [[REFUS_DOCKER, reponse(1, `dérogation validée par ${RELECTEUR} : vite`)], /ligne 2 : dérogation au refus de la ligne 1, qui cite socle-acceptable:SA2\.INV-1 : aucune règle du dépôt ne se déroge/],
    [[REFUS_DOCKER, reponse(1, 'à voir')], /ligne 2 : réponse sans décision/],
    [[['2026-11-30', TICKET_ACCEPTABLE, 'socle-acceptable:SA2.INV-1', 'docker lancé', 'refus']], /ligne 1 : refus sans garde/],
  ];
  for (const [lignes, attendu] of cas) {
    const p = projetAcceptable(lignes);
    const r = exporter({ projet: p, sel: SEL_EPREUVE });
    assert.ok(r.erreurs.some((e) => /^source illisible, docs\/c7e\/registre-ecarts\.md, /.test(e) && attendu.test(e)), `${attendu} parmi ${r.erreurs.join(' ; ')}`);
    assert.equal(existsSync(join(p, JOURNAL)), false, 'rien n\'est écrit');
  }
});

test('D12 : les étapes d\'un kit dev s\'exportent selon la section 6.10 du socle ; une étape hors de son ordre arrête l\'export', () => {
  const empreinte = sha256('patch du kit');
  const kit = `docs/demandes/${TICKET_ACCEPTABLE}/kits/dev-001.json`;
  const registre = (...etapes) => ['# Registre des kits', '', '| Date | Ticket | Kit | Empreinte | Étape | Par |', '|---|---|---|---|---|---|', ...etapes.map(([date, etape, par, e = empreinte]) => `| ${date} | ${TICKET_ACCEPTABLE} | ${kit} | ${e} | ${etape} | ${par} |`), ''].join('\n');
  const p = projetAcceptable([], registre(['2026-11-30', 'remis', 'orchestrateur'], ['2026-11-30', 'validé', RELECTEUR], ['2026-12-01', 'appliqué', RELECTEUR], ['2026-12-02', 'retour arrière', RELECTEUR]));
  assert.deepStrictEqual(exporter({ projet: p, sel: SEL_EPREUVE }).erreurs, []);
  const etapes = duFormat(p, 'orchestrateur.kits/1');
  const ancre = { nature: 'kit', ref: empreinteSalee(SEL_EPREUVE, empreinte) };
  assert.deepStrictEqual(etapes.map((x) => [x.type, x.ordre, x.niveau, x.nature, x.motif, x.sujet, x.cible, x.invariant, x.date]), [
    ['observation', 'OC1', 'N1', 'remis', 'kit-dev', 'agent:orchestrateur-c7e', 'instance', undefined, '2026-11-30T00:00:00Z'],
    ['decision', 'OC1', 'humain', 'validation', 'kit-dev', 'developpeur', 'instance', undefined, '2026-11-30T00:00:00Z'],
    ['observation', 'OC1', 'humain', 'applique', 'kit-dev', 'developpeur', 'instance', undefined, '2026-12-01T00:00:00Z'],
    ['observation', 'OC1', 'humain', 'retour-arriere', 'kit-dev', 'developpeur', 'instance', undefined, '2026-12-02T00:00:00Z'],
  ]);
  assert.ok(etapes.every((x) => JSON.stringify(x.ancre) === JSON.stringify(ancre)), 'l\'ancre relie les étapes du kit');
  assert.deepStrictEqual(etapes[1].decision, { valeur: 'retenue', vise: etapes[0].numero });
  const texte = lire(join(p, JOURNAL));
  for (const mot of [TICKET_ACCEPTABLE, empreinte, 'dev-001', RELECTEUR]) assert.ok(!texte.includes(mot), mot);
  // Une étape exportée ne change plus ; une étape hors de son ordre rend la source fautive, et rien n'est écrit.
  commit(p, 'réécrire', '2026-12-03 09:00:00', { 'docs/c7e/registre-kits.md': registre(['2026-11-30', 'remis', 'orchestrateur'], ['2026-11-30', 'validé', RELECTEUR], ['2026-12-01', 'échec', RELECTEUR]) });
  const avant = lire(join(p, JOURNAL));
  const reecrit = exporter({ projet: p, sel: SEL_EPREUVE });
  assert.ok(reecrit.erreurs.some((e) => /^docs\/c7e\/registre-kits\.md réécrit : la ligne 3 a changé depuis son export, ou a disparu : rien n'est exporté/.test(e)), reecrit.erreurs.join(' ; '));
  assert.equal(lire(join(p, JOURNAL)), avant, 'rien n\'est écrit');
  for (const [etapesFautives, attendu] of [
    [[['2026-11-30', 'validé', RELECTEUR]], /ligne 1 : validé sans remise du kit/],
    [[['2026-11-30', 'remis', 'orchestrateur'], ['2026-12-01', 'appliqué', RELECTEUR]], /ligne 2 : appliqué avant la validation du kit/],
    [[['2026-11-30', 'remis', 'orchestrateur'], ['2026-11-30', 'remis', 'orchestrateur']], /ligne 2 : le kit .* est déjà remis/],
    [[['2026-11-30', 'livré', 'orchestrateur']], /ligne 1 : étape « livré » : remis, validé, appliqué, échec ou retour arrière/],
    [[['2026-11-30', 'remis', 'orchestrateur'], ['2026-11-30', 'validé', RELECTEUR, sha256('autre patch')]], /ligne 2 : empreinte du kit .* différente de celle de sa remise/],
    [[['2026-11-30', 'remis', 'orchestrateur'], ['2026-11-30', 'validé', RELECTEUR], ['2026-12-01', 'échec', RELECTEUR], ['2026-12-02', 'retour arrière', RELECTEUR]], /ligne 4 : retour arrière sans application du kit/],
    [[['30/11/2026', 'remis', 'orchestrateur']], /ligne 1 : date « 30\/11\/2026 » : AAAA-MM-JJ/],
    [[['2026-11-30', 'remis', 'orchestrateur', 'abc']], /ligne 1 : empreinte : celle du patch, SHA-256/],
  ]) {
    const q = projetAcceptable([], registre(...etapesFautives));
    const r = exporter({ projet: q, sel: SEL_EPREUVE });
    assert.ok(r.erreurs.some((e) => attendu.test(e)), `${attendu} parmi ${r.erreurs.join(' ; ')}`);
    assert.equal(existsSync(join(q, JOURNAL)), false);
  }
});
