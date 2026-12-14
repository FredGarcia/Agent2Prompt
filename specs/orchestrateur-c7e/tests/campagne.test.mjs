// Recette de la campagne de mesure de l'orchestrateur (orchestrateur-c7e 3.9.0, D9), sur des campagnes d'épreuve
// écrites dans des projets temporaires : plans préenregistrés, ratifiés et scellés, évaluations par des évaluateurs
// indépendants, personnes ou modèles, verdicts au test du signe, résultats regénérés. La recette n'écrit que dans
// ses dossiers temporaires.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { DEPOTS, FORMAT_DEPOTS } from '../outils/depots.mjs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { assembler } from '../../../tools/bundle.mjs';
import {
  CAMPAGNES, FORMAT_CAMPAGNE, FORMAT_EVALUATION, SEUIL_PAIRES, controlerPlan, empreinteDuPlan, indicateurs, mesurer, principal, ratifier, seuil, texteDuResultat, verdict, verifier,
} from '../outils/campagne.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MANIFESTE = JSON.parse(lire(join(SPEC, 'manifest.json')));
const ENTREE = lire(join(SPEC, 'SKILL.md'));
const TRAITANT = 'Développeur d\'épreuve';
const EVALUATRICE = 'Évaluatrice d\'épreuve';
/** Un dépôt de tickets d'épreuve (D14), avec son dépôt de l'application, à côté, que rien ne touche. */
function temporaire(nom) {
  const p = mkdtempSync(join(tmpdir(), `orchestrateur-${nom}-`));
  const application = mkdtempSync(join(tmpdir(), `orchestrateur-${nom}-application-`));
  for (const d of [p, application]) execFileSync('git', ['init', '-q'], { cwd: d });
  mkdirSync(join(p, 'docs', 'c7e'), { recursive: true });
  writeFileSync(join(p, DEPOTS), `${JSON.stringify({ format: FORMAT_DEPOTS, application: [{ nom: 'application', chemin: application }] })}\n`);
  return p;
}
const dossierDe = (p, nom = 'essai') => join(p, ...CAMPAGNES.split('/'), nom);

/** Un plan de `n` paires, non ratifié : tickets ABC-1 à ABC-2n, le ticket impair traité avec la méthode. */
function plan(n = SEUIL_PAIRES, autres = {}) {
  return {
    format: FORMAT_CAMPAGNE,
    nom: 'essai',
    methode: '3.9.0',
    traitants: [{ nom: TRAITANT }, { modele: 'modele-a' }],
    paires: Array.from({ length: n }, (_, i) => ({ id: `P${String(i + 1).padStart(2, '0')}`, avec: `ABC-${2 * i + 1}`, sans: `ABC-${2 * i + 2}`, complexite: 'moyenne', criticite: 'haute' })),
    ...autres,
  };
}

function ecrirePlan(p, contenu, nom = 'essai') {
  mkdirSync(dossierDe(p, nom), { recursive: true });
  writeFileSync(join(dossierDe(p, nom), 'plan.json'), `${JSON.stringify(contenu, null, 2)}\n`);
}

/** Le texte d'une évaluation ; `champs` remplace ou retire (valeur null) des lignes de l'en-tête. */
function evaluation(paire, ticket, condition, champs = {}, corps = '## Constats\n\n- Un constat de l\'évaluateur.\n') {
  const entete = {
    format: FORMAT_EVALUATION, campagne: 'essai', paire, ticket, condition, date: '2026-12-02', evaluateur: 'observateur-externe', modele: 'modele-b',
    conventions: '8/10', 'cas-limites': '3/4', dependances: '4/5', ...champs,
  };
  return `---\n${Object.entries(entete).filter(([, v]) => v !== null).map(([k, v]) => `${k}: ${v}`).join('\n')}\n---\n\n${corps}`;
}

function evaluer(p, paire, ticket, condition, champs = {}, nom = 'essai') {
  mkdirSync(join(dossierDe(p, nom), 'evaluations'), { recursive: true });
  writeFileSync(join(dossierDe(p, nom), 'evaluations', `${ticket}.md`), evaluation(paire, ticket, condition, champs));
}

/** Un projet avec un plan de `n` paires ratifié le 2026-12-01 par le développeur d'épreuve. */
function campagneRatifiee(n = SEUIL_PAIRES) {
  const p = temporaire('campagne');
  ecrirePlan(p, plan(n));
  assert.deepStrictEqual(ratifier({ projet: p, campagne: 'essai', par: TRAITANT, date: '2026-12-01' }).erreurs, []);
  return p;
}

/**
 * Évalue chaque paire d'une campagne ratifiée : `issues[i]` dit, pour la paire i, qui l'emporte en Q et en R :
 * 'm', la méthode, 'b', la base, '=', égalité, '0', l'indicateur non défini du côté sans la méthode.
 */
function evaluerToutes(p, issues) {
  const comptes = { m: ['9/10', '5/10'], b: ['5/10', '9/10'], '=': ['7/10', '7/10'], 0: ['7/10', '0/0'] };
  issues.forEach(([q, r], i) => {
    const id = `P${String(i + 1).padStart(2, '0')}`;
    const [qa, qs] = comptes[q];
    const [ra, rs] = comptes[r];
    evaluer(p, id, `ABC-${2 * i + 1}`, 'avec', { conventions: qa, 'cas-limites': qa, dependances: ra });
    evaluer(p, id, `ABC-${2 * i + 2}`, 'sans', { conventions: qs, 'cas-limites': qs, dependances: rs });
  });
}

/** Empreinte de chaque fichier sous `racine` : le projet avant et après une commande. */
function instantane(racine) {
  const res = {};
  const parcourir = (d) => {
    for (const n of readdirSync(d)) {
      const c = join(d, n);
      if (statSync(c).isDirectory()) parcourir(c);
      else res[relative(racine, c).split(sep).join('/')] = readFileSync(c, 'utf8');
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

test('D9 : un plan préenregistré, au format fermé, se ratifie avant toute évaluation et se scelle : un plan changé depuis, ou une campagne évaluée qui se ratifie de nouveau, est refusé', () => {
  const p = temporaire('plan');
  ecrirePlan(p, plan());
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, [], 'un plan non ratifié, sans évaluation, est conforme');
  evaluer(p, 'P01', 'ABC-1', 'avec');
  assert.ok(verifier({ projet: p }).erreurs.includes(`${CAMPAGNES}/essai/evaluations/ : des évaluations sans plan ratifié ; le plan se ratifie avant toute évaluation`));
  rmSync(join(dossierDe(p), 'evaluations'), { recursive: true });
  const r = ratifier({ projet: p, campagne: 'essai', par: TRAITANT, date: '2026-12-01' });
  assert.deepStrictEqual(r.erreurs, []);
  const scelle = JSON.parse(lire(join(dossierDe(p), 'plan.json')));
  assert.deepStrictEqual(scelle.ratification, { par: TRAITANT, date: '2026-12-01', empreinte: empreinteDuPlan(plan()) });
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, []);
  // Un plan changé depuis sa ratification : une paire, un traitant ou la méthode.
  for (const change of [(x) => { x.paires[0].sans = 'ABC-99'; }, (x) => { x.traitants.pop(); }, (x) => { x.methode = '3.9.1'; }]) {
    const altere = structuredClone(scelle);
    change(altere);
    ecrirePlan(p, altere);
    assert.deepStrictEqual(verifier({ projet: p }).erreurs, [`${CAMPAGNES}/essai/plan.json : plan changé depuis sa ratification : ses paires, ses traitants ou sa méthode ne sont plus ceux qu'elle a scellés`]);
  }
  // Ratifié de nouveau avant toute évaluation, le plan changé se scelle ; une fois évalué, plus jamais.
  assert.equal(ratifier({ projet: p, campagne: 'essai', par: TRAITANT, date: '2026-12-01' }).deja, true);
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, []);
  evaluer(p, 'P01', 'ABC-1', 'avec');
  assert.deepStrictEqual(ratifier({ projet: p, campagne: 'essai', par: TRAITANT, date: '2026-12-03' }).erreurs, [`${CAMPAGNES}/essai : des évaluations existent déjà ; un plan évalué ne se ratifie plus`]);
  // Le format fermé du plan.
  const fautes = controlerPlan({ ...plan(), inconnu: 1, nom: 'autre', paires: [...plan(2).paires, { id: 'P01', avec: 'ABC-1', sans: 'abc', complexite: 'enorme', criticite: 'haute' }] }, 'essai');
  for (const attendue of ['clé inconnue inconnu']) assert.ok(fautes.includes(attendue), fautes.join('\n'));
  const fautes2 = controlerPlan({ ...plan(), paires: [...plan(2).paires, { id: 'P01', avec: 'ABC-1', sans: 'abc', complexite: 'enorme', criticite: 'haute' }] }, 'autre');
  for (const attendue of [
    'nom « essai » : celui de son dossier, autre',
    'paire P01 : deux fois',
    'paire P01 : le ticket ABC-1 figure déjà dans le plan ; chaque ticket une seule fois',
    'paire P01 : sans « abc », la clé d\'un ticket',
    'paire P01 : complexite « enorme », faible, moyenne, haute',
  ]) assert.ok(fautes2.includes(attendue), `${attendue}\n${fautes2.join('\n')}`);
  assert.ok(controlerPlan({ ...plan(), traitants: [] }, 'essai').includes('traitants : au moins un, une personne par son nom ou un modèle par le sien'));
  assert.ok(controlerPlan({ ...plan(), traitants: [{ nom: 'A', modele: 'b' }] }, 'essai')[0].startsWith('traitant {"nom":"A","modele":"b"} :'));
});

test('D9 : une évaluation au format fermé, datée après la ratification, du ticket et de la condition de sa paire, par un évaluateur indépendant : ni un modèle qui a traité un ticket, ni une personne qui en a traité un ou a ratifié le plan', () => {
  const p = campagneRatifiee();
  const erreursDe = (ticket) => verifier({ projet: p }).erreurs.filter((e) => e.startsWith(`${CAMPAGNES}/essai/evaluations/${ticket}.md : `)).map((e) => e.slice(`${CAMPAGNES}/essai/evaluations/${ticket}.md : `.length));
  evaluer(p, 'P01', 'ABC-1', 'avec');
  evaluer(p, 'P01', 'ABC-2', 'sans', { evaluateur: 'evaluateur', modele: null, nom: EVALUATRICE });
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, [], 'un autre modèle, une autre personne');
  const cas = [
    [{ modele: 'modele-a' }, 'évaluateur non indépendant : le modèle modele-a a traité des tickets de la campagne'],
    [{ evaluateur: 'evaluateur', modele: null, nom: 'développeur D\'ÉPREUVE' }, 'évaluateur non indépendant : cette personne a traité des tickets de la campagne'],
    [{ date: '2026-11-30' }, 'date 2026-11-30 : avant la ratification du plan, le 2026-12-01'],
    [{ condition: 'sans' }, 'ticket « ABC-3 » : la paire P02 traite ABC-4 sans la méthode'],
    [{ paire: 'P99' }, 'paire « P99 » : absente du plan'],
    [{ evaluateur: 'evaluateur' }, 'nom : requis pour l\'évaluateur evaluateur'],
    [{ evaluateur: 'relecteur' }, 'evaluateur « relecteur » : evaluateur, une personne, ou observateur-externe, un modèle'],
    [{ conventions: '11/10' }, 'conventions « 11/10 » : n/d, deux entiers, n au plus d'],
    [{ format: 'orchestrateur.evaluation/2' }, 'format « orchestrateur.evaluation/2 », attendu orchestrateur.evaluation/1'],
    [{ ratification: 'oui' }, 'clé inconnue ratification'],
    [{ dependances: null }, 'clé requise absente dependances'],
  ];
  for (const [champs, attendue] of cas) {
    evaluer(p, 'P02', 'ABC-3', 'avec', champs);
    assert.ok(erreursDe('ABC-3').includes(attendue), `${JSON.stringify(champs)} : ${attendue}\n${erreursDe('ABC-3').join('\n')}`);
  }
  // La personne qui a ratifié le plan n'évalue pas, même si elle n'a traité aucun ticket.
  const q = temporaire('ratifiant');
  ecrirePlan(q, plan(SEUIL_PAIRES, { traitants: [{ modele: 'modele-a' }] }));
  ratifier({ projet: q, campagne: 'essai', par: 'Référent', date: '2026-12-01' });
  evaluer(q, 'P01', 'ABC-1', 'avec', { evaluateur: 'evaluateur', modele: null, nom: 'Référent' });
  assert.ok(verifier({ projet: q }).erreurs.includes(`${CAMPAGNES}/essai/evaluations/ABC-1.md : évaluateur non indépendant : cette personne a ratifié le plan`));
  // Le fichier porte le nom de son ticket, et son corps les constats.
  writeFileSync(join(dossierDe(p), 'evaluations', 'ABC-5.md'), evaluation('P03', 'ABC-6', 'sans', {}, 'rien'));
  assert.ok(erreursDe('ABC-5').includes('nom du fichier : ABC-6.md, celui de son ticket'));
  assert.ok(erreursDe('ABC-5').includes('corps : ## Constats, puis les points de l\'évaluateur'));
});

test('D9 : le verdict de chaque indicateur suit le test du signe exact, unilatéral, au seuil de 5 % : observé, contraire, non observé, et indécidable sous dix paires ; égalités et indicateurs non définis écartés', () => {
  assert.deepStrictEqual([4, 5, 8, 10, 12, 20].map(seuil), [null, 5, 7, 9, 10, 15]);
  // Le tableau du module est celui que calcule l'outil.
  const module = lire(join(SPEC, 'modules', 'mesure', 'SKILL.md'));
  const [n, k] = ['Paires non égales', 'Victoires requises'].map((t) => module.split('\n').find((l) => l.startsWith(`| ${t} |`)).split('|').slice(2, -1).map((c) => Number(c.trim())));
  assert.deepStrictEqual(k, n.map(seuil));
  const cas = [
    [{ methode: 9, base: 1, egalites: 0 }, 'observe', 9],
    [{ methode: 8, base: 2, egalites: 0 }, 'non-observe', 9],
    [{ methode: 1, base: 9, egalites: 0 }, 'contraire', 9],
    [{ methode: 7, base: 1, egalites: 2 }, 'observe', 7],
    [{ methode: 0, base: 0, egalites: 10 }, 'non-observe', null],
    [{ methode: 9, base: 0, egalites: 0 }, 'indecidable', 8],
  ];
  for (const [comptes, attendu, s] of cas) assert.deepStrictEqual([verdict(comptes).verdict, verdict(comptes).seuil], [attendu, s], JSON.stringify(comptes));
  assert.equal(verdict({ methode: 9, base: 1, egalites: 0 }).p, 0.010742);
  // Q, moyenne des parts définies des conventions et des cas limites ; R, la part des dépendances ; une part sans dénominateur n'est pas définie.
  const lus = (conventions, casLimites, dependances) => {
    const compte = (x) => ({ n: Number(x.split('/')[0]), d: Number(x.split('/')[1]) });
    const i = indicateurs({ comptes: { conventions: compte(conventions), 'cas-limites': compte(casLimites), dependances: compte(dependances) } });
    return [i.Q && Math.round((1000 * i.Q.p) / i.Q.q), i.R && Math.round((1000 * i.R.p) / i.R.q)];
  };
  assert.deepStrictEqual([lus('8/10', '1/2', '3/4'), lus('8/10', '0/0', '0/0'), lus('0/0', '0/0', '1/1')], [[650, 750], [800, null], [null, 1000]]);
  // Sur une campagne : Q, la méthode devant dans neuf paires sur dix ; R, égal partout, et non défini d'un côté dans une paire.
  const p = campagneRatifiee();
  evaluerToutes(p, [['m', '='], ['m', '='], ['m', '='], ['m', '='], ['m', '='], ['m', '='], ['m', '='], ['m', '='], ['m', '='], ['b', '0']]);
  const r = mesurer({ projet: p, campagne: 'essai' });
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.indicateurs.Q, { methode: 9, base: 1, egalites: 0, evaluees: 10, n: 10, seuil: 9, p: 0.010742, verdict: 'observe' });
  assert.deepStrictEqual(r.indicateurs.R, { methode: 0, base: 0, egalites: 9, evaluees: 9, n: 0, seuil: null, p: 1, verdict: 'indecidable' });
  assert.deepStrictEqual(r.donnees[9], { paire: 'P10', complexite: 'moyenne', criticite: 'haute', avec: 'ABC-19', sans: 'ABC-20', Q: { avec: 500, sans: 900 }, R: { avec: 700, sans: null } });
  // Dix paires où la base l'emporte en R : contraire ; huit sur dix pour la méthode en Q : non observé.
  const c = campagneRatifiee();
  evaluerToutes(c, [['m', 'b'], ['m', 'b'], ['m', 'b'], ['m', 'b'], ['m', 'b'], ['m', 'b'], ['m', 'b'], ['m', 'b'], ['b', 'b'], ['b', 'b']]);
  assert.deepStrictEqual(Object.values(mesurer({ projet: c, campagne: 'essai' }).indicateurs).map((x) => x.verdict), ['non-observe', 'contraire']);
});

test('D9 : aucun signe ni verdict avant que toutes les paires du plan soient évaluées ; le résultat s\'écrit alors, se regénère à l\'identique, et verifier refuse un résultat retouché', () => {
  const p = campagneRatifiee(12);
  evaluerToutes(p, Array(7).fill(['m', 'm']));
  const encours = mesurer({ projet: p, campagne: 'essai' });
  assert.deepStrictEqual([encours.close, encours.paires, encours.indicateurs, encours.donnees], [false, { plan: 12, evaluees: 7 }, null, null], 'sept paires toutes favorables : ni signe ni verdict');
  const l = lancer('mesurer', '--campagne', 'essai', '--projet', p);
  assert.match(l.sortie, /^ {2}en cours : aucun signe ni verdict avant que toutes les paires du plan soient évaluées$/m);
  assert.deepStrictEqual(lancer('mesurer', '--campagne', 'essai', '--ecrire', '--projet', p), { code: 1, sortie: '', erreur: 'REFUS  campagne en cours : 7 paires évaluées sur 12 ; le résultat s\'écrit une fois toutes les paires évaluées' });
  assert.ok(!existsSync(join(dossierDe(p), 'resultat.md')));
  evaluerToutes(p, [...Array(10).fill(['m', 'm']), ['m', 'b'], ['m', '=']]);
  const e = lancer('mesurer', '--campagne', 'essai', '--ecrire', '--projet', p);
  assert.equal(e.code, 0, e.erreur);
  assert.match(e.sortie, /^ {2}Q, qualité : méthode devant 12, base devant 0, égalités 0 ; seuil 10 sur 12 ; p = 0,000 : effet observé$/m);
  assert.match(e.sortie, /^ {2}R, maîtrise des risques : méthode devant 10, base devant 1, égalités 1 ; seuil 9 sur 11 ; p = 0,006 : effet observé$/m);
  const resultat = lire(join(dossierDe(p), 'resultat.md'));
  assert.equal(resultat, texteDuResultat(mesurer({ projet: p, campagne: 'essai' })));
  assert.match(resultat, /^# Résultat de la campagne essai$/m);
  assert.match(resultat, /^\| P12 \| moyenne \| haute \| ABC-23 \| ABC-24 \| 0,900 \| 0,500 \| 0,700 \| 0,700 \|$/m);
  assert.match(resultat, /^- Évaluateurs : observateur-externe modele-b\.$/m);
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, []);
  writeFileSync(join(dossierDe(p), 'resultat.md'), resultat.replace('effet observé', 'effet non observé'));
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, [`${CAMPAGNES}/essai/resultat.md : n'est pas celui que l'outil regénère ; mesurer --ecrire`]);
  // Un résultat écrit avant la fin, puis une évaluation retirée : refusé.
  writeFileSync(join(dossierDe(p), 'resultat.md'), resultat);
  rmSync(join(dossierDe(p), 'evaluations', 'ABC-24.md'));
  assert.deepStrictEqual(verifier({ projet: p }).erreurs, [`${CAMPAGNES}/essai/resultat.md : écrit avant que toutes les paires du plan soient évaluées`]);
});

test('D9 : l\'outil ne lit que la campagne et n\'écrit que la ratification du plan et le résultat ; ligne de commande et codes de sortie', () => {
  const p = temporaire('outil');
  ecrirePlan(p, plan());
  writeFileSync(join(p, 'fiche.md'), '# Fiche de transformation : ABC-1\n');
  const avant = instantane(p);
  assert.deepStrictEqual(lancer('verifier', '--projet', p), { code: 0, sortie: '1 campagne conforme : plan scellé, évaluations indépendantes, résultat fidèle s\'il est écrit', erreur: '' });
  assert.equal(lancer('mesurer', '--campagne', 'essai', '--projet', p).code, 1, 'plan non ratifié');
  assert.deepStrictEqual(instantane(p), avant, 'verifier et mesurer n\'écrivent rien');
  assert.match(lancer('ratifier', '--campagne', 'essai', '--par', TRAITANT, '--date', '2026-12-01', '--projet', p).sortie, /^plan de la campagne essai ratifié le 2026-12-01 par Développeur d'épreuve, scellé par l'empreinte [0-9a-f]{12} ; à versionner avant la première évaluation$/);
  const apres = instantane(p);
  assert.deepStrictEqual(Object.keys(apres).filter((f) => apres[f] !== avant[f]), [`${CAMPAGNES}/essai/plan.json`], 'ratifier n\'écrit que le plan');
  evaluerToutes(p, Array(10).fill(['m', 'm']));
  const evalue = instantane(p);
  assert.equal(lancer('mesurer', '--campagne', 'essai', '--ecrire', '--projet', p).code, 0);
  const fin = instantane(p);
  assert.deepStrictEqual(Object.keys(fin).filter((f) => fin[f] !== evalue[f]), [`${CAMPAGNES}/essai/resultat.md`], 'mesurer --ecrire n\'écrit que le résultat');
  assert.equal(JSON.parse(lancer('mesurer', '--campagne', 'essai', '--json', '--projet', p).sortie).indicateurs.Q.verdict, 'observe');
  for (const argv of [['publier'], ['mesurer', '--projet', p], ['ratifier', '--campagne', 'essai', '--projet', p], ['verifier', '--json'], ['mesurer', '--campagne']]) assert.equal(lancer(...argv).code, 2, argv.join(' '));
  assert.deepStrictEqual(lancer('ratifier', '--campagne', 'essai', '--par', TRAITANT, '--date', '2026-13-01', '--projet', p), { code: 1, sortie: '', erreur: 'REFUS  date « 2026-13-01 » : AAAA-MM-JJ' });
  assert.equal(lancer('verifier', '--campagne', 'absente', '--projet', p).erreur, `ALTÉRÉ  ${CAMPAGNES}/absente : campagne absente`);
  assert.equal(lancer('verifier', '--projet', temporaire('vide')).sortie, 'aucune campagne');
});

test('spécification : D9 active, chaque invariant de D9 a sa ligne de recette, D7.INV-1 suit la campagne, scénarios R25 et R26 ; la transmission ne porte pas l\'outil', () => {
  assert.match(ENTREE, /^\| D9 \| Campagne de mesure de la valeur \| 3\.1 \| active \| D7 \| `modules\/mesure\/SKILL\.md` \|$/m);
  const module = lire(join(SPEC, 'modules', 'mesure', 'SKILL.md'));
  assert.match(module, /^status: active$/m);
  assert.deepStrictEqual(MANIFESTE.modules.find((m) => m.id === 'mesure'), { id: 'mesure', path: 'modules/mesure/SKILL.md', dimensions: ['D9'], status: 'active' });
  const definis = [...ENTREE.matchAll(/^- \*\*(D9\.INV-\d+)\*\* : /gm)].map((m) => m[1]);
  assert.deepStrictEqual(definis, ['D9.INV-1', 'D9.INV-2', 'D9.INV-3', 'D9.INV-4']);
  const source = lire(join(ICI, 'campagne.test.mjs')).replace(/\\'/g, '\'');
  for (const id of definis) {
    const ligne = module.split('\n').find((l) => l.startsWith(`| ${id} | `));
    assert.ok(ligne, `${id} : aucune ligne de recette`);
    const titres = [...ligne.matchAll(/« ([^»]+?) »/g)].map((m) => m[1]);
    assert.ok(titres.length >= 2, `${id} : deux tests cités au moins`);
    for (const t of titres) assert.ok(source.includes(`test('${t}'`), `${id} : aucun test intitulé « ${t} »`);
  }
  assert.match(ENTREE, /^- \*\*D7\.INV-1\*\* : [^\n]*campagne de mesure close[^\n]*« hypothèse »/m);
  // Les scénarios de recette sont au module `recette` depuis 3.13.0.
  const recette = lire(join(SPEC, 'modules', 'recette', 'SKILL.md'));
  for (const id of ['R25', 'R26']) assert.match(recette, new RegExp(`^\\| ${id} \\| [^\\n]+\\| D9\\.INV-\\d`, 'm'), id);
  const { fichiers } = assembler(SPEC);
  assert.ok(fichiers.some((f) => f.rel === 'modules/mesure/SKILL.md') && fichiers.every((f) => !/^(?:outils|tests)\//.test(f.rel)), 'le module voyage, l\'outil et sa recette restent dans le clone');
  for (const commande of ['ratifier', 'verifier', 'mesurer']) assert.match(module, new RegExp(`node <dépôt>/specs/orchestrateur-c7e/outils/campagne\\.mjs ${commande} `), `le module donne la commande ${commande}`);
});
