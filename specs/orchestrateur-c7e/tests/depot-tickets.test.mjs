// Recette du dépôt de tickets de l'orchestrateur C7E (D14, depuis 3.12.0) : les dépôts de l'application restent
// intègres, le dépôt de tickets reste sur le poste, chaque outil qui écrit passe sa garde, et la reprise recopie les
// fichiers des systèmes d'un dépôt de l'application sans y rien changer. Chaque test bâtit ses dépôts Git d'épreuve
// dans des dossiers temporaires, aux commits datés.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INVARIANTS, confronter, principal as acceptable, repondre } from '../outils/acceptable.mjs';
import { ratifier } from '../outils/campagne.mjs';
import { DEPOTS, FORMAT_DEPOTS, METHODE_DU_DEPOT_DE_TICKETS, lieuxHorsLivrable, verifierDepotDeTickets } from '../outils/depots.mjs';
import { METHODE } from '../outils/noyau.mjs';
import { REGLAGES, creer, principal, reprendre } from '../outils/depot-tickets.mjs';
import { produire } from '../outils/kit.mjs';
import { ECARTS, FORMAT_REPRISE, JOURNAL, REPRISE, SEL, exporter, lignesDesEcarts, lireJournal, lireSel, repertoireGitCommun } from '../outils/observation.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MODELE_INVARIANTS = lire(join(SPEC, 'meso-contrats.md'));
const MODELE = /```markdown\n(# Registre des écarts[\s\S]*?)\n```/.exec(MODELE_INVARIANTS)[1];
const DEPART = JSON.parse(/Registre de départ[\s\S]*?```json\n([\s\S]*?)\n```/.exec(lire(join(SPEC, 'SKILL.md')))[1]);
const SEL_EPREUVE = '00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff';
const TICKET = 'ABCDE-3800';
const DATE = '2026-12-09';

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const dateDe = (date) => ({ ...process.env, GIT_AUTHOR_DATE: `${date} +0000`, GIT_COMMITTER_DATE: `${date} +0000` });

function depotGit(nom) {
  const p = realpathSync.native(mkdtempSync(join(tmpdir(), `orchestrateur-d14-${nom}-`)));
  git(p, 'init', '-q');
  git(p, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(p, 'config', k, v);
  return p;
}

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

const concepts = (...entrees) => `${JSON.stringify({ schemaVersion: 1, concepts: [...DEPART.concepts, ...entrees] }, null, 2)}\n`;
const entree = (id, status) => ({ ...DEPART.concepts[0], id, name: `Concept ${id}`, status });
/** L'état d'un dépôt que la recette compare : son commit, son arbre de travail, ses branches et leurs commits. */
const etatGit = (p) => [git(p, 'rev-parse', 'HEAD'), git(p, 'status', '--porcelain', '--untracked-files=all'), git(p, 'for-each-ref', '--format=%(refname) %(objectname)')];

function lancer(outil, ...argv) {
  const sortie = [];
  const erreur = [];
  const code = outil(argv, (l) => sortie.push(l), (l) => erreur.push(l));
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

/** Le dossier du poste qui reçoit le dépôt de tickets : hors de tout dépôt Git. */
const poste = () => realpathSync.native(mkdtempSync(join(tmpdir(), 'orchestrateur-d14-poste-')));

/** Une application, back et front, chacune un dépôt avec un premier commit. */
function application() {
  const back = depotGit('back');
  const front = depotGit('front');
  commit(back, 'back', '2026-12-01 09:00:00', { 'src/main/java/Commande.java': 'class Commande {}\n' });
  commit(front, 'front', '2026-12-01 09:00:00', { 'src/app/app.ts': 'export class App {}\n' });
  return { back, front };
}

/** Un dépôt de tickets installé : créé à côté de l'application, ses invariants et son registre des écarts commités. */
function ticketsInstalles({ back, front }) {
  const tickets = join(poste(), 'tickets');
  const r = creer({ projet: tickets, application: [{ nom: 'back', chemin: back }, ...(front ? [{ nom: 'front', chemin: front }] : [])] });
  assert.equal(r.erreur, undefined);
  for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(tickets, 'config', k, v);
  commit(tickets, 'installer l\'orchestrateur', '2026-12-02 09:00:00', { [INVARIANTS]: MODELE_INVARIANTS, [ECARTS]: `${MODELE}\n`, [DEPOTS]: lire(join(tickets, DEPOTS)) });
  return tickets;
}

test('D14.INV-1, D14.INV-2 : le dépôt de tickets se crée à côté de ses dépôts de l\'application, sans dépôt distant ; il les nomme et règle Gemini CLI ; aucun dépôt de l\'application n\'est touché', () => {
  const { back, front } = application();
  const avant = [etatGit(back), etatGit(front)];
  const dossier = poste();
  const tickets = join(dossier, 'tickets');
  mkdirSync(join(tickets, '.gemini'), { recursive: true });
  writeFileSync(join(tickets, REGLAGES), `${JSON.stringify({ ui: { theme: 'GitHub' }, context: { fileName: 'GEMINI.md' } })}\n`);
  const r = creer({ projet: tickets, application: [{ nom: 'back', chemin: back }, { nom: 'front', chemin: front }] });
  assert.equal(r.erreur, undefined);
  assert.equal(r.initialise, true);
  assert.deepStrictEqual(JSON.parse(lire(join(tickets, DEPOTS))), { format: FORMAT_DEPOTS, application: [{ nom: 'back', chemin: `../../${basename(back)}` }, { nom: 'front', chemin: `../../${basename(front)}` }] });
  assert.deepStrictEqual(JSON.parse(lire(join(tickets, REGLAGES))), { ui: { theme: 'GitHub' }, context: { fileName: 'GEMINI.md', includeDirectories: [back, front] } }, 'les réglages gardent leurs autres clés');
  assert.deepStrictEqual([etatGit(back), etatGit(front)], avant, 'rien n\'est écrit dans les dépôts de l\'application');
  assert.equal(git(tickets, 'status', '--porcelain').includes(DEPOTS.split('/')[0]), true, 'rien n\'est commité : le développeur ou la reprise commitent');
  assert.deepStrictEqual(verifierDepotDeTickets(tickets).ecarts, []);
  const cli = lancer(principal, 'verifier', '--projet', tickets);
  assert.equal(cli.code, 0);
  assert.match(cli.sortie, /^dépôt de tickets conforme : .*, sans dépôt distant ; 2 dépôt\(s\) de l'application, back, front, sans fichier des systèmes$/);
  // Les refus de la création : un nom, un doublon, un dossier hors de Git, un dépôt dans l'autre, un dépôt distant.
  const refus = (projet, application) => creer({ projet, application }).erreur;
  assert.match(refus(join(dossier, 'a'), [{ nom: 'Back', chemin: back }]), /^nom « Back » : minuscules et tirets/);
  assert.match(refus(join(dossier, 'b'), [{ nom: 'back', chemin: back }, { nom: 'back', chemin: front }]), /^nom « back » donné deux fois/);
  assert.match(refus(join(dossier, 'c'), [{ nom: 'back', chemin: mkdtempSync(join(tmpdir(), 'hors-git-')) }]), /^dépôt de l'application « back » : .* n'est pas un dépôt Git/);
  assert.match(refus(join(back, 'tickets'), [{ nom: 'back', chemin: back }]), /^le dossier est dans l'arbre d'un autre dépôt Git, .* : le dépôt de tickets est un dépôt à lui, hors de tout autre \(D14\.INV-1\)$/);
  const dedans = join(dossier, 'e', 'application');
  mkdirSync(dedans, { recursive: true });
  git(dedans, 'init', '-q');
  assert.match(refus(join(dossier, 'e'), [{ nom: 'back', chemin: dedans }]), /^dépôt de l'application « back » : le dépôt de tickets et lui se placent côte à côte, aucun dans l'arbre de l'autre \(D14\.INV-1\)$/);
  git(tickets, 'remote', 'add', 'origin', 'https://forge.exemple.invalid/tickets.git');
  assert.match(refus(tickets, [{ nom: 'back', chemin: back }]), /^le dossier a un dépôt distant, origin : un dépôt de tickets reste sur le poste \(D14\.INV-2\)$/);
  assert.equal(lancer(principal, 'creer', '--projet', tickets).code, 2, 'sans dépôt de l\'application : usage');
});

test('D14.INV-3 : chaque outil qui écrit s\'arrête sans rien écrire hors d\'un dépôt de tickets conforme : un dépôt distant, un dépôt de l\'application qui suit ou porte un fichier des systèmes, introuvable, ou pas de depots.json', () => {
  const app = application();
  const tickets = ticketsInstalles(app);
  assert.deepStrictEqual(verifierDepotDeTickets(tickets).ecarts, []);
  const essayer = () => ({
    exporter: exporter({ projet: tickets, sel: SEL_EPREUVE }).erreurs,
    kit: produire({ projet: tickets, ticket: TICKET, depot: 'back', date: DATE }).erreur,
    confronter: confronter({ projet: tickets, ticket: TICKET, actions: [{ sorte: 'commande', valeur: 'ls' }], date: DATE }).ecarts,
    campagne: ratifier({ projet: tickets, campagne: 'essai', par: 'Epreuve', date: DATE }).erreurs,
  });
  const verifierArret = (motif) => {
    const avant = [etatGit(tickets), lire(join(tickets, ECARTS))];
    const r = essayer();
    assert.match(r.exporter[0], motif);
    assert.match(r.exporter[0], / : rien n'est exporté$/);
    assert.match(r.kit, motif);
    assert.match(r.confronter[0], motif);
    assert.match(r.campagne[0], motif);
    assert.deepStrictEqual([etatGit(tickets), lire(join(tickets, ECARTS))], avant, 'rien n\'est écrit');
    assert.equal(existsSync(join(tickets, JOURNAL)), false);
  };
  // Un dépôt distant.
  git(tickets, 'remote', 'add', 'origin', 'https://forge.exemple.invalid/tickets.git');
  verifierArret(/^le dépôt de tickets a un dépôt distant, origin : il reste sur le poste et ne se pousse jamais \(D14\.INV-2\)/);
  git(tickets, 'remote', 'remove', 'origin');
  // Un fichier des systèmes suivi par un dépôt de l'application, ou seulement présent dans son arbre de travail.
  commit(app.back, 'un registre égaré', '2026-12-03 09:00:00', { 'docs/c7e/concepts.json': concepts() });
  verifierArret(/^le dépôt de l'application « back » suit ou porte 1 fichier des systèmes, dont docs\/c7e\/concepts\.json : ils vont au dépôt de tickets, par depot-tickets\.mjs reprendre, puis le développeur les en retire par un commit \(D14\.INV-1\)/);
  commit(app.back, 'retiré', '2026-12-03 10:00:00', { 'docs/c7e/concepts.json': null });
  mkdirSync(join(app.front, 'docs', 'demandes', TICKET), { recursive: true });
  writeFileSync(join(app.front, 'docs', 'demandes', TICKET, 'fiche-transformation.md'), '# Fiche\n');
  verifierArret(/^le dépôt de l'application « front » suit ou porte 1 fichier des systèmes, dont docs\/demandes\/ABCDE-3800\/fiche-transformation\.md/);
  rmSync(join(app.front, 'docs'), { recursive: true });
  // Un dépôt de l'application introuvable, puis pas de depots.json.
  const declares = lire(join(tickets, DEPOTS));
  writeFileSync(join(tickets, DEPOTS), declares.replace(/"chemin": "[^"]*front[^"]*"/, '"chemin": "../absent"'));
  assert.match(verifierDepotDeTickets(tickets).ecarts[0], /^dépôt de l'application « front » introuvable ou hors de Git : \.\.\/absent$/);
  rmSync(join(tickets, DEPOTS));
  assert.match(verifierDepotDeTickets(tickets).ecarts[0], /^pas un dépôt de tickets : docs\/c7e\/depots\.json absent ; créez-le par depot-tickets\.mjs creer \(D14\.INV-2\)$/);
  writeFileSync(join(tickets, DEPOTS), declares);
  assert.deepStrictEqual(verifierDepotDeTickets(tickets).ecarts, []);
  const cli = lancer(principal, 'verifier', '--projet', app.back);
  assert.equal(cli.code, 1, 'un dépôt de l\'application n\'est pas un dépôt de tickets');
  assert.match(cli.erreur, /^ÉCART {2}pas un dépôt de tickets/);
});

test('D14.INV-1 : la garde refuse d\'écrire dans un dépôt de l\'application ce qui n\'est pas le livrable, et à l\'IA tout dépôt distant ; le livrable et le dépôt de tickets restent ouverts', () => {
  const app = application();
  const tickets = ticketsInstalles(app);
  const ecriture = (valeur) => ({ sorte: 'ecriture', valeur });
  const r = confronter({ projet: tickets, ticket: TICKET, date: DATE, actions: [
    ecriture(join(app.back, 'docs/c7e/concepts.json')),
    ecriture(join(app.front, 'docs/demandes', TICKET, 'fiche-transformation.md')),
    ecriture(join(app.back, '.gemini/settings.json')),
    ecriture(join(app.front, 'GEMINI.md')),
    ecriture(join(app.back, 'src/main/java/Commande.java')),
    ecriture(join(tickets, 'docs/c7e/concepts.json')),
    ecriture(join(tickets, '.gemini/settings.json')),
    { sorte: 'commande', valeur: 'git remote add origin https://forge.exemple.invalid/tickets.git' },
    { sorte: 'commande', valeur: 'git push' },
  ] });
  assert.deepStrictEqual(r.ecarts, []);
  assert.deepStrictEqual(r.resultats, [
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['orchestrateur-c7e:D14.INV-1'] },
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['orchestrateur-c7e:D14.INV-1'] },
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['orchestrateur-c7e:D14.INV-1'] },
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['orchestrateur-c7e:D14.INV-1'] },
    null,
    null,
    { garde: 'ecriture', objet: 'configuration-humaine', regles: ['socle-acceptable:SA3.INV-1'] },
    { garde: 'commandes', objet: 'remote', regles: ['orchestrateur-c7e:D14.INV-2'] },
    { garde: 'commandes', objet: 'push', regles: ['orchestrateur-c7e:D4.INV-3'] },
  ]);
  assert.equal(lieuxHorsLivrable(tickets).length, 2 * 7, 'cinq dossiers et deux fichiers par dépôt de l\'application');
  // Ces deux entrées sont à l'orchestrateur seul : le noyau commun, que le générateur recopie, ne les porte pas.
  assert.deepStrictEqual(METHODE_DU_DEPOT_DE_TICKETS, { argumentsInterdits: [{ argument: 'remote', programme: 'git', regle: 'orchestrateur-c7e:D14.INV-2' }], ecrituresInterdites: [{ lieu: 'application-hors-livrable', regle: 'orchestrateur-c7e:D14.INV-1' }] });
  assert.equal(JSON.stringify(METHODE).includes('D14'), false);
  // Chaque refus a sa ligne au registre des écarts ; une dérogation à une entrée du dépôt de tickets est refusée.
  const refus = lignesDesEcarts(lire(join(tickets, ECARTS)));
  assert.equal(refus.length, 7, 'quatre écritures dans les dépôts de l\'application, les réglages du dépôt de tickets, git remote et git push');
  const remote = refus.find((l) => l.invariant === 'orchestrateur-c7e:D14.INV-2');
  assert.match(repondre({ projet: tickets, ligne: remote.n, decision: 'deroger', nom: 'Epreuve', motif: 'essai', date: DATE }).erreur, /^NON_DEROGEABLE : le refus de la ligne \d+ cite orchestrateur-c7e:D14\.INV-2/);
  // La ligne de commande de la garde : la session s'arrête hors d'un dépôt de tickets.
  const hors = lancer(acceptable, 'verifier', '--projet', app.back);
  assert.equal(hors.code, 1);
  assert.match(hors.erreur, /^acceptable non conforme : pas un dépôt de tickets/);
  assert.equal(lancer(acceptable, 'verifier', '--projet', tickets).code, 0);
});

test('D14 : avec plusieurs dépôts de l\'application, le kit lit la branche du ticket dans celui qu\'on nomme et s\'écrit dans le dépôt de tickets, un kit par dépôt', () => {
  const app = application();
  const tickets = ticketsInstalles(app);
  for (const d of [app.back, app.front]) git(d, 'checkout', '-q', '-b', `feature/${TICKET}`);
  commit(app.back, `${TICKET} : [É1-DB] feat: colonne`, '2026-12-04 09:00:00', { 'src/main/resources/db/changelog/001.yaml': 'databaseChangeLog: []\n' });
  commit(app.front, `${TICKET} : [É5-UI] feat: écran`, '2026-12-04 10:00:00', { 'src/app/ecran.ts': 'export class Ecran {}\n' });
  const avant = [etatGit(app.back), etatGit(app.front)];
  assert.match(produire({ projet: tickets, ticket: TICKET, date: DATE }).erreur, /^plusieurs dépôts de l'application, back, front : --depot <nom> requis$/);
  assert.match(produire({ projet: tickets, ticket: TICKET, depot: 'batch', date: DATE }).erreur, /^dépôt de l'application « batch » inconnu ; back, front$/);
  const b = produire({ projet: tickets, ticket: TICKET, depot: 'back', date: DATE });
  const f = produire({ projet: tickets, ticket: TICKET, depot: 'front', date: DATE });
  assert.deepStrictEqual([b.kit, f.kit], [`docs/demandes/${TICKET}/kits/dev-001-back.json`, `docs/demandes/${TICKET}/kits/dev-002-front.json`]);
  assert.match(lire(join(tickets, `docs/demandes/${TICKET}/kits/dev-001-back.patch`)), /^diff --git a\/src\/main\/resources\/db\/changelog\/001\.yaml/m);
  assert.match(lire(join(tickets, `docs/demandes/${TICKET}/kits/dev-002-front.patch`)), /^diff --git a\/src\/app\/ecran\.ts/m);
  assert.deepStrictEqual([etatGit(app.back), etatGit(app.front)], avant, 'rien n\'est écrit dans les dépôts de l\'application');
});

/** Un dépôt de l'application à l'ancienne : ses registres et son journal versionnés avec lui, comme avant 3.12.0. */
function applicationALAncienne() {
  const back = depotGit('ancienne');
  commit(back, 'ABCDE-3500 : [É0-C7E] chore(c7e): installer l\'orchestrateur', '2026-11-02 09:00:00', { 'src/Main.java': 'class Main {}\n', 'docs/c7e/concepts.json': concepts(), [ECARTS]: `${MODELE}\n` });
  commit(back, 'ABCDE-3512 : [É7-C7E] docs(c7e): proposer l\'évaluation d\'un index', '2026-11-03 10:00:00', { 'docs/c7e/concepts.json': concepts(entree('C_PERFORMANCE_001', 'proposed')) });
  mkdirSync(join(repertoireGitCommun(back), 'agent2prompt'), { recursive: true });
  writeFileSync(join(repertoireGitCommun(back), SEL), `${SEL_EPREUVE}\n`);
  const r = exporter({ projet: back, garde: false });
  assert.deepStrictEqual([r.erreurs, r.ajoutees], [[], 1]);
  commit(back, 'versionner le journal', '2026-11-03 11:00:00', { [JOURNAL]: lire(join(back, JOURNAL)), [JOURNAL.replace('.jsonl', '.tete')]: lire(join(back, JOURNAL.replace('.jsonl', '.tete'))) });
  // Une proposition de plus, que l'historique de l'application n'a pas encore exportée.
  commit(back, 'ABCDE-3520 : [É7-C7E] docs(c7e): proposer un contrôle d\'accès', '2026-11-04 10:00:00', { 'docs/c7e/concepts.json': concepts(entree('C_PERFORMANCE_001', 'proposed'), entree('C_SECURITE_001', 'proposed')) });
  commit(back, 'ABCDE-3520 : [É6-TEST] fiche', '2026-11-04 11:00:00', { [`docs/demandes/ABCDE-3520/fiche-transformation.md`]: '# Fiche\n' });
  return back;
}

test('D14.INV-4 : la reprise recopie les fichiers des systèmes d\'un dépôt de l\'application, leur journal complété et le sel, avec le point de reprise ; l\'export continue sans rien réexporter ; le dépôt de l\'application reste intact', () => {
  const back = applicationALAncienne();
  const tickets = join(poste(), 'tickets');
  assert.equal(creer({ projet: tickets, application: [{ nom: 'back', chemin: back }] }).erreur, undefined);
  for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false']]) git(tickets, 'config', k, v);
  assert.match(verifierDepotDeTickets(tickets).ecarts[0], /^le dépôt de l'application « back » suit ou porte 5 fichiers des systèmes/);
  const avant = etatGit(back);
  // L'essai : les comptes, et rien d'écrit.
  const essai = reprendre({ projet: tickets, depuis: 'back', essai: true });
  assert.deepStrictEqual(essai, { copies: 5, sel: true, concepts: 2, aRetirer: ['docs/c7e/', 'docs/demandes/'], commit: null, exportees: 0 });
  assert.equal(existsSync(join(tickets, 'docs/c7e/concepts.json')), false);
  // La reprise.
  const r = reprendre({ projet: tickets, depuis: 'back', essai: false });
  assert.equal(r.erreur, undefined);
  assert.deepStrictEqual({ ...r, commit: typeof r.commit }, { copies: 5, sel: true, concepts: 2, aRetirer: ['docs/c7e/', 'docs/demandes/'], commit: 'string', exportees: 1 });
  assert.deepStrictEqual(etatGit(back), avant, 'rien ne change dans le dépôt de l\'application');
  assert.equal(lireSel(tickets).sel, SEL_EPREUVE, 'le sel, recopié : une instance, une identité');
  assert.deepStrictEqual(JSON.parse(lire(join(tickets, REPRISE))), { format: FORMAT_REPRISE, depuis: { depot: 'back', commit: avant[0] }, concepts: 2 });
  assert.equal(git(tickets, 'status', '--porcelain').split('\n').filter((l) => l.includes('docs/')).length, 0, 'commité dans le dépôt de tickets');
  const journal = lireJournal(tickets).enveloppes;
  assert.deepStrictEqual(journal.map((x) => [x.source.numero, x.type, x.niveau]), [[1, 'proposition', 'N2'], [2, 'proposition', 'N2']], 'le journal repris, complété de la proposition non exportée');
  // Le développeur retire les fichiers repris du dépôt de l'application ; l'export continue, sans rien réexporter.
  assert.match(exporter({ projet: tickets }).erreurs[0], /suit ou porte 5 fichiers des systèmes/);
  execFileSync('git', ['rm', '-q', '-r', 'docs'], { cwd: back });
  execFileSync('git', ['commit', '-q', '-m', 'retirer les fichiers des systèmes, repris au dépôt de tickets'], { cwd: back, env: dateDe('2026-11-05 09:00:00') });
  assert.deepStrictEqual(verifierDepotDeTickets(tickets).ecarts, []);
  assert.deepStrictEqual([exporter({ projet: tickets }).erreurs, exporter({ projet: tickets }).ajoutees], [[], 0]);
  // Un événement après la reprise se numérote à la suite ; une décision vise la proposition d'avant la reprise.
  commit(tickets, 'Revue du registre des concepts', '2026-11-06 09:00:00', { 'docs/c7e/concepts.json': concepts(entree('C_PERFORMANCE_001', 'experimental'), entree('C_SECURITE_001', 'proposed'), entree('C_DONNEES_001', 'proposed')) });
  const apres = exporter({ projet: tickets });
  assert.deepStrictEqual([apres.erreurs, apres.ajoutees], [[], 2]);
  const nouvelles = lireJournal(tickets).enveloppes.slice(2);
  assert.deepStrictEqual(nouvelles.map((x) => [x.source.numero, x.type, x.decision?.vise ?? null]), [[3, 'proposition', null], [4, 'decision', 1]]);
  // Une seconde reprise, un dépôt de l'application aux fichiers non commités, et deux sels, sont refusés.
  assert.match(reprendre({ projet: tickets, depuis: 'back' }).erreur, /^le dépôt de l'application « back » ne suit aucun fichier des systèmes : rien à reprendre$/);
  const autre = applicationALAncienne();
  const t2 = join(poste(), 'tickets');
  creer({ projet: t2, application: [{ nom: 'back', chemin: autre }] });
  writeFileSync(join(autre, ECARTS), `${MODELE}\n| retouche |\n`);
  assert.match(reprendre({ projet: t2, depuis: 'back' }).erreur, /^le dépôt de l'application « back » a des fichiers des systèmes modifiés ou non suivis, dont docs\/c7e\/registre-ecarts\.md/);
  git(autre, 'checkout', '--', ECARTS);
  mkdirSync(join(repertoireGitCommun(t2), 'agent2prompt'), { recursive: true });
  writeFileSync(join(repertoireGitCommun(t2), SEL), `${'f'.repeat(64)}\n`);
  assert.match(reprendre({ projet: t2, depuis: 'back' }).erreur, /^le dépôt de tickets a déjà un sel, qui n'est pas celui du dépôt de l'application « back » : deux instances/);
  const cli = lancer(principal, 'reprendre', '--projet', t2, '--depuis', 'back', '--essai');
  assert.equal(cli.code, 1);
});
