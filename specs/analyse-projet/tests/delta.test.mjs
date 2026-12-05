// Recette du delta de deux analyses (analyse-projet 1.1.0, D6) : comparaison par identifiant stable, décisions
// du développeur sur les recommandations précédentes, règle changée, déplacement probable, rapport et
// delta.json cohérents, ligne de commande qui n'écrit qu'où on le lui dit, refus ; et la lecture de l'annexe
// d'exemple du module rapport.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLASSES, DECISIONS, SORTS, VERSION, comparer, delta, lireAnalyse, principal, rapportDelta, skillDeLaRegle, versionsChangees } from '../outils/delta.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const OUTIL = join(SPEC, 'outils', 'delta.mjs');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const temporaire = (nom) => mkdtempSync(join(tmpdir(), `delta-${nom}-`));
const trie = (xs) => [...xs].sort();

const REFERENCES = { 'socle-back-front': '1.0.1', java: '1.1.1', angular: '1.0.1' };
const constat = (id, stableId, axe, regle, gravite = 'majeur') => ({ id, stableId, axe, regle, gravite, preuve: { source: 'S1', emplacement: stableId.split(':')[1], extrait: '…' }, impact: '…' });
/** Une annexe d'épreuve, schéma 2 par défaut. */
const analyse = ({ schemaVersion = 2, generatedAt, version = '1.1.0', references = REFERENCES, sources, axes, constats, recommandations, suite }) => ({
  schemaVersion,
  generatedAt,
  skill: { name: 'analyse-projet', version },
  references,
  cadrage: { mode: 'rapport', perimetre: 'projet', axes: axes.map((a) => a.id), profondeur: 'survol' },
  sources,
  axes,
  constats,
  hypotheses: [],
  recommandations,
  plans: [],
  ...(suite === undefined ? {} : { suite }),
});
const SOURCES_1 = [{ id: 'S1', nature: 'depot', nom: 'acme-api', revision: '9f2c1e7', lecture: 'complete' }, { id: 'S2', nature: 'depot', nom: 'acme-web', revision: '41ab0d3', lecture: 'echantillon' }];
const SOURCES_2 = [{ id: 'S1', nature: 'depot', nom: 'acme-api', revision: 'c0ffee1', lecture: 'complete' }, { id: 'S2', nature: 'depot', nom: 'acme-web', revision: 'd00d001', lecture: 'echantillon' }];
const F = {
  openInView: constat('F01', 'AX7.java:D4.INV-2@back:src/main/resources/application.yml', 'AX7', 'java:D4.INV-2'),
  concat: constat('F02', 'AX6.java:D4.INV-4@back:src/main/java/com/acme/order/OrderSearch.java', 'AX6', 'java:D4.INV-4', 'bloquant'),
  cors: constat('F03', 'AX6.SC4.INV-3@back:src/main/java/com/acme/shared/security/SecurityConfig.java', 'AX6', 'SC4.INV-3', 'bloquant'),
  signal: constat('F04', 'AX8.angular:D4.INV-3@front:src/app/features/orders/feature/order-form.ts', 'AX8', 'angular:D4.INV-3', 'mineur'),
  tests: constat('F05', 'AX5.D3.INV-1@back:*', 'AX5', 'D3.INV-1', 'info'),
};
const PRECEDENTE = analyse({
  schemaVersion: 1,
  generatedAt: '2026-10-20T09:00:00Z',
  version: '1.0.2',
  sources: SOURCES_1,
  axes: [{ id: 'AX5', etat: 'a_surveiller' }, { id: 'AX6', etat: 'critique' }, { id: 'AX7', etat: 'a_risque' }, { id: 'AX8', etat: 'satisfaisant' }, { id: 'AX9', etat: 'non_evalue' }],
  constats: [F.openInView, F.concat, F.cors, F.signal, F.tests],
  recommandations: [
    { id: 'R01', constats: ['F03'], effort: 'S', dependDe: [], phase: 0 },
    { id: 'R02', constats: ['F02'], effort: 'M', dependDe: [], phase: 0 },
    { id: 'R03', constats: ['F01', 'F05'], effort: 'M', dependDe: ['R02'], phase: 1 },
    { id: 'R04', constats: ['F04'], effort: 'S', dependDe: [], phase: 2 },
  ],
});
const SUITE = {
  precedente: { generatedAt: '2026-10-20T09:00:00Z', sources: [{ nom: 'acme-api', revision: '9f2c1e7' }, { nom: 'acme-web', revision: '41ab0d3' }] },
  decisions: [
    { id: 'R01', decision: 'retenue' },
    { id: 'R02', decision: 'retenue', raison: 'avant la mise en production' },
    { id: 'R03', decision: 'ecartee', raison: 'open-in-view est posé dans le profil prod' },
  ],
};
const nouveau = constat('F06', 'AX6.java:D5.INV-1@back:src/main/java/com/acme/shared/security/JwtFilter.java', 'AX6', 'java:D5.INV-1');
const COURANTE = analyse({
  generatedAt: '2026-12-01T09:00:00Z',
  sources: SOURCES_2,
  axes: [{ id: 'AX5', etat: 'a_surveiller' }, { id: 'AX6', etat: 'a_risque' }, { id: 'AX7', etat: 'a_risque' }, { id: 'AX8', etat: 'a_surveiller' }, { id: 'AX10', etat: 'echantillonne' }],
  constats: [{ ...F.openInView, id: 'F01' }, { ...F.concat, id: 'F02', gravite: 'majeur' }, { ...nouveau, id: 'F03' }],
  recommandations: [{ id: 'R01', constats: ['F02'], effort: 'M', dependDe: [], phase: 0 }],
  suite: SUITE,
});
const ecrire = (dossier, nom, objet) => {
  const chemin = join(dossier, nom);
  mkdirSync(dirname(chemin), { recursive: true });
  writeFileSync(chemin, `${JSON.stringify(objet, null, 2)}\n`);
  return chemin;
};
const lancer = (...args) => {
  const r = spawnSync(process.execPath, [OUTIL, ...args], { encoding: 'utf8' });
  return { code: r.status, sortie: r.stdout.trimEnd(), erreur: r.stderr.trimEnd() };
};

test('D6 : deux analyses du même projet se comparent par identifiant stable, chaque constat classé une fois, résolu, nouveau ou persistant, les axes avant et après ; à entrées identiques, le même delta', () => {
  const { delta: d, erreurs } = comparer(lireAnalyse(JSON.stringify(PRECEDENTE)).analyse, lireAnalyse(JSON.stringify(COURANTE)).analyse);
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual([d.schemaVersion, d.skill, d.sourcesCommunes, d.versionsChangees], [1, { name: 'analyse-projet', version: VERSION }, ['acme-api', 'acme-web'], ['analyse-projet']]);
  const ids = (xs) => xs.map((x) => x.stableId);
  assert.deepStrictEqual(ids(d.constats.resolus), [F.cors.stableId, F.signal.stableId], 'triés par identifiant stable');
  assert.deepStrictEqual(ids(d.constats.nouveaux), [nouveau.stableId]);
  assert.deepStrictEqual(ids(d.constats.persistants), [F.concat.stableId, F.openInView.stableId]);
  assert.deepStrictEqual(ids(d.constats.regleChangee), [F.tests.stableId]);
  const classes = [...ids(d.constats.resolus), ...ids(d.constats.nouveaux), ...ids(d.constats.persistants), ...ids(d.constats.regleChangee)];
  assert.deepStrictEqual(trie(classes), trie([...new Set([...PRECEDENTE.constats, ...COURANTE.constats].map((c) => c.stableId))]), 'chaque constat de l\'une ou de l\'autre, une fois');
  assert.deepStrictEqual(d.axes.map((x) => [x.id, x.avant, x.apres]), [['AX10', null, 'echantillonne'], ['AX5', 'a_surveiller', 'a_surveiller'], ['AX6', 'critique', 'a_risque'], ['AX7', 'a_risque', 'a_risque'], ['AX8', 'satisfaisant', 'a_surveiller'], ['AX9', 'non_evalue', null]]);
  // Le même delta, aux mêmes entrées, quel que soit l'ordre des listes.
  const melange = { ...COURANTE, constats: [...COURANTE.constats].reverse(), axes: [...COURANTE.axes].reverse(), suite: { ...SUITE, decisions: [...SUITE.decisions].reverse() } };
  const pm = { ...PRECEDENTE, constats: [...PRECEDENTE.constats].reverse(), recommandations: [...PRECEDENTE.recommandations].reverse(), axes: [...PRECEDENTE.axes].reverse() };
  assert.deepStrictEqual(comparer(lireAnalyse(JSON.stringify(pm)).analyse, lireAnalyse(JSON.stringify(melange)).analyse).delta, d);
});

test('D6 : chaque recommandation précédente porte la décision du développeur, retenue, écartée ou reportée, ou sans décision, et le sort de ses constats ; une décision ne vient jamais de l\'outil', () => {
  const { delta: d } = comparer(lireAnalyse(JSON.stringify(PRECEDENTE)).analyse, lireAnalyse(JSON.stringify(COURANTE)).analyse);
  assert.deepStrictEqual(d.recommandations, [
    { id: 'R01', decision: 'retenue', raison: null, constats: { resolus: [F.cors.stableId], persistants: [], regleChangee: [] }, sort: 'suivie' },
    { id: 'R02', decision: 'retenue', raison: 'avant la mise en production', constats: { resolus: [], persistants: [F.concat.stableId], regleChangee: [] }, sort: 'en_cours' },
    { id: 'R03', decision: 'ecartee', raison: 'open-in-view est posé dans le profil prod', constats: { resolus: [], persistants: [F.openInView.stableId], regleChangee: [F.tests.stableId] }, sort: 'ecartee' },
    { id: 'R04', decision: null, raison: null, constats: { resolus: [F.signal.stableId], persistants: [], regleChangee: [] }, sort: 'sans_decision' },
  ], 'R04, sans décision du développeur, reste sans décision même si ses constats sont résolus : l\'outil ne décide pas');
  assert.ok(d.recommandations.every((r) => SORTS.includes(r.sort) && (r.decision === null || DECISIONS.includes(r.decision))));
  // Reportée ; retenue sans aucun constat lisible : indécidable ; sans bloc suite, tout est sans décision, et la limite le dit.
  const avec = (decisions) => comparer(lireAnalyse(JSON.stringify(PRECEDENTE)).analyse, lireAnalyse(JSON.stringify({ ...COURANTE, suite: { ...SUITE, decisions } })).analyse).delta;
  assert.deepStrictEqual(avec([{ id: 'R04', decision: 'reportee', raison: 'après la migration Angular' }]).recommandations.map((r) => [r.id, r.sort]), [['R01', 'sans_decision'], ['R02', 'sans_decision'], ['R03', 'sans_decision'], ['R04', 'reportee']]);
  const precedenteAnalyste = { ...PRECEDENTE, recommandations: [{ id: 'R01', constats: ['F05'], effort: 'S', dependDe: [], phase: 1 }] };
  const r = comparer(lireAnalyse(JSON.stringify(precedenteAnalyste)).analyse, lireAnalyse(JSON.stringify({ ...COURANTE, suite: { ...SUITE, decisions: [{ id: 'R01', decision: 'retenue' }] } })).analyse).delta;
  assert.deepStrictEqual(r.recommandations.map((x) => [x.id, x.sort]), [['R01', 'indecidable']]);
  const sans = comparer(lireAnalyse(JSON.stringify(PRECEDENTE)).analyse, lireAnalyse(JSON.stringify({ ...COURANTE, suite: null })).analyse).delta;
  assert.ok(sans.recommandations.every((x) => x.sort === 'sans_decision' && x.decision === null));
  assert.match(sans.limites[0], /^annexe courante sans bloc suite : les décisions du développeur sur les recommandations précédentes sont inconnues$/);
  const { suite, ...sansSuite } = COURANTE;
  const v1 = comparer(lireAnalyse(JSON.stringify(PRECEDENTE)).analyse, lireAnalyse(JSON.stringify({ ...sansSuite, schemaVersion: 1 })).analyse).delta;
  assert.match(v1.limites[0], /^annexe courante au schéma 1, sans bloc suite/);
});

test('D6 : un skill qui a changé de version rend ses constats absents de règle changée, pas résolus ; un déplacement probable se signale sans se rapprocher', () => {
  assert.deepStrictEqual(['java:D4.INV-2', 'SC4.INV-3', 'D3.INV-1', 'angular:D4.INV-3'].map(skillDeLaRegle), ['java', 'socle-back-front', 'analyse-projet', 'angular']);
  const p = lireAnalyse(JSON.stringify(PRECEDENTE)).analyse;
  assert.deepStrictEqual(versionsChangees(p, lireAnalyse(JSON.stringify(COURANTE)).analyse), ['analyse-projet'], 'le skill lui-même, 1.0.2 puis 1.1.0');
  const { delta: d } = comparer(p, lireAnalyse(JSON.stringify(COURANTE)).analyse);
  assert.deepStrictEqual(d.constats.regleChangee.map((x) => [x.stableId, x.skill]), [[F.tests.stableId, 'analyse-projet']], 'F05, règle de l\'analyste, absent après le changement de version : règle changée');
  assert.deepStrictEqual(d.constats.resolus.map((x) => x.stableId), [F.cors.stableId, F.signal.stableId]);
  assert.deepStrictEqual(d.constats.nouveaux.map((x) => [x.stableId, x.id]), [[nouveau.stableId, 'F03']]);
  assert.deepStrictEqual(d.constats.persistants.map((x) => [x.stableId, x.id, x.idApres, x.gravite, x.graviteApres]), [[F.concat.stableId, 'F02', 'F02', 'bloquant', 'majeur'], [F.openInView.stableId, 'F01', 'F01', 'majeur', 'majeur']]);
  assert.deepStrictEqual(d.axes, [
    { id: 'AX10', avant: null, apres: 'echantillonne', sens: 'nouveau' },
    { id: 'AX5', avant: 'a_surveiller', apres: 'a_surveiller', sens: 'inchange' },
    { id: 'AX6', avant: 'critique', apres: 'a_risque', sens: 'ameliore' },
    { id: 'AX7', avant: 'a_risque', apres: 'a_risque', sens: 'inchange' },
    { id: 'AX8', avant: 'satisfaisant', apres: 'a_surveiller', sens: 'degrade' },
    { id: 'AX9', avant: 'non_evalue', apres: null, sens: 'disparu' },
  ]);
  // java change de version : ses constats absents deviennent de règle changée ; ceux du socle restent résolus.
  const javaMonte = { ...COURANTE, references: { ...REFERENCES, java: '1.2.0' } };
  const dj = comparer(p, lireAnalyse(JSON.stringify(javaMonte)).analyse).delta;
  assert.deepStrictEqual(dj.versionsChangees, ['analyse-projet', 'java']);
  assert.deepStrictEqual(dj.constats.regleChangee.map((x) => x.stableId), [F.tests.stableId], 'les deux constats java restants sont persistants, pas absents');
  const javaDisparu = { ...javaMonte, constats: javaMonte.constats.filter((c) => c.regle !== 'java:D4.INV-2') };
  const dd = comparer(p, lireAnalyse(JSON.stringify(javaDisparu)).analyse).delta;
  assert.deepStrictEqual(dd.constats.regleChangee.map((x) => [x.stableId, x.skill]), [[F.tests.stableId, 'analyse-projet'], [F.openInView.stableId, 'java']]);
  assert.deepStrictEqual(dd.recommandations.find((r) => r.id === 'R03').constats, { resolus: [], persistants: [], regleChangee: [F.tests.stableId, F.openInView.stableId] });
  assert.match(dd.limites.join(' ; '), /versions changées entre les deux analyses, analyse-projet, java : un constat de ces règles absent de l'analyse courante est de règle changée, pas résolu/);
  // Déplacement probable : même axe, même règle, même dépôt, autre chemin.
  const deplace = { ...COURANTE, constats: [...COURANTE.constats, constat('F04', 'AX6.SC4.INV-3@back:src/main/java/com/acme/shared/security/WebSecurity.java', 'AX6', 'SC4.INV-3', 'bloquant')] };
  const dp = comparer(p, lireAnalyse(JSON.stringify(deplace)).analyse).delta;
  assert.deepStrictEqual(dp.constats.deplacementsProbables, [{ resolu: F.cors.stableId, nouveau: 'AX6.SC4.INV-3@back:src/main/java/com/acme/shared/security/WebSecurity.java' }]);
  assert.ok(dp.constats.resolus.some((x) => x.stableId === F.cors.stableId) && dp.constats.nouveaux.some((x) => x.id === 'F04'), 'signalé, non rapproché : le résolu reste résolu, le nouveau reste nouveau');
  assert.match(dp.limites.at(-1), /^1 déplacement probable, signalé sans être rapproché$/);
  const autreDepot = { ...COURANTE, constats: [...COURANTE.constats, constat('F04', 'AX6.SC4.INV-3@front:src/proxy.conf.json', 'AX6', 'SC4.INV-3', 'bloquant')] };
  assert.deepStrictEqual(comparer(p, lireAnalyse(JSON.stringify(autreDepot)).analyse).delta.constats.deplacementsProbables, [], 'un autre dépôt n\'est pas un déplacement');
});

test('D6 : le rapport d\'évolution dit les mêmes nombres et identifiants que delta.json, et la ligne de commande n\'écrit qu\'à côté de l\'annexe courante, ou là où on le lui dit', () => {
  const d = temporaire('cli');
  const p = ecrire(d, 'analyses/2026-10-20/analyse.json', PRECEDENTE);
  const c = ecrire(d, 'analyses/2026-12-01/analyse.json', COURANTE);
  const r = lancer(p, c);
  assert.deepStrictEqual([r.code, r.erreur], [0, '']);
  assert.equal(r.sortie, `delta : 2 résolus, 1 nouveaux, 2 persistants, 1 de règle changée ; 4 recommandations précédentes ; écrit dans ${join(d, 'analyses', '2026-12-01')}`);
  assert.deepStrictEqual(readdirSync(join(d, 'analyses', '2026-12-01')).sort(), ['analyse.json', 'delta.json', 'delta.md']);
  assert.deepStrictEqual(readdirSync(join(d, 'analyses', '2026-10-20')), ['analyse.json'], 'rien à côté de l\'annexe précédente');
  const json = JSON.parse(lire(join(d, 'analyses', '2026-12-01', 'delta.json')));
  const md = lire(join(d, 'analyses', '2026-12-01', 'delta.md'));
  assert.equal(md, rapportDelta(json));
  assert.match(md, /^# Évolution entre deux analyses\n/);
  assert.match(md, /\n2 constats résolus, 1 nouveau, 2 persistants, 1 de règle changée ; 4 recommandations précédentes : 1 suivie, 1 en cours, 1 écartée, 1 sans décision\.\n/);
  assert.match(md, /\n\| R03 \| ecartee \| open-in-view est posé dans le profil prod \| 0 \| 1 \| 1 \| écartée \|\n/);
  assert.match(md, /\n\| AX6 \| critique \| a_risque \| amélioré \|\n/);
  for (const classe of ['resolus', 'nouveaux', 'persistants', 'regleChangee']) for (const x of json.constats[classe]) assert.ok(md.includes(`\`${x.stableId}\` (${x.id}, ${x.axe}, ${x.regle}, ${x.gravite})`), `${classe} : ${x.stableId}`);
  assert.ok(CLASSES.length === 4 && md.includes('## Constats de règle changée'));
  // Déterminisme : le même delta, octet pour octet, à la seconde exécution et quand l'ordre des listes change.
  const r2 = lancer(p, c);
  assert.equal(r2.code, 0);
  assert.equal(lire(join(d, 'analyses', '2026-12-01', 'delta.json')), `${JSON.stringify(json, null, 2)}\n`);
  const melange = { ...COURANTE, constats: [...COURANTE.constats].reverse(), suite: { ...SUITE, decisions: [...SUITE.decisions].reverse() } };
  const pm = { ...PRECEDENTE, constats: [...PRECEDENTE.constats].reverse(), recommandations: [...PRECEDENTE.recommandations].reverse() };
  assert.deepStrictEqual(delta(ecrire(d, 'm/p.json', pm), ecrire(d, 'm/c.json', melange)).delta, json);
  // --sortie : ailleurs, et seulement là ; --json : rien d'écrit.
  const ailleurs = join(d, 'evolution');
  assert.equal(lancer(p, c, '--sortie', ailleurs).code, 0);
  assert.deepStrictEqual(readdirSync(ailleurs).sort(), ['delta.json', 'delta.md']);
  const sorties = [];
  assert.equal(principal([p, c, '--json'], { stdout: (s) => sorties.push(s), stderr: () => {} }), 0);
  assert.deepStrictEqual(JSON.parse(sorties.join('')), json);
  assert.deepStrictEqual(readdirSync(join(d, 'm')).sort(), ['c.json', 'p.json']);
  for (const args of [[p], [p, c, '--json', '--sortie', ailleurs], [p, c, '--sortie'], [p, c, '--inconnu']]) assert.equal(lancer(...args).code, 2, args.join(' '));
});

test('D6 : une annexe hors schéma, deux projets différents ou une décision sur une recommandation inconnue sont refusés ; l\'annexe de l\'exemple du module rapport se lit', () => {
  const erreursDe = (objet, nom = 'x.json') => lireAnalyse(JSON.stringify(objet), nom).erreurs;
  assert.deepStrictEqual(erreursDe(PRECEDENTE), []);
  assert.deepStrictEqual(erreursDe(COURANTE), []);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, schemaVersion: 3 }), ['x.json : schemaVersion 3 : 1 ou 2 attendu']);
  assert.deepStrictEqual(erreursDe({ ...PRECEDENTE, suite: SUITE }), ['x.json : suite : le bloc suite demande le schéma 2']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, suite: { ...SUITE, decisions: [{ id: 'R01', decision: 'retenue' }, { id: 'R01', decision: 'ecartee', raison: 'x' }] } }), ['x.json : suite.decisions : R01 en double']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, suite: { ...SUITE, decisions: [{ id: 'R03', decision: 'ecartee' }] } }), ['x.json : suite.decisions (R03) : une raison, dans les mots du développeur, pour une recommandation ecartee']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, suite: { ...SUITE, decisions: [{ id: 'R03', decision: 'refusee', raison: 'x' }] } }), ['x.json : suite.decisions (R03) : decision "refusee" hors de retenue, ecartee, reportee']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, suite: { decisions: [] } }), ['x.json : suite.precedente : { generatedAt, sources } de l\'analyse précédente attendus']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, constats: [...COURANTE.constats, { ...nouveau, id: 'F09' }] }), [`x.json : identifiant stable en double : ${nouveau.stableId}`]);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, recommandations: [{ id: 'R01', constats: ['F42'] }] }), ['x.json : recommandation R01 : constat F42 inconnu (D4.INV-1)']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, axes: [{ id: 'AX1', etat: 'bof' }] }), ['x.json : axes[0] (AX1) : etat "bof" hors de critique, a_risque, a_surveiller, satisfaisant, non_evalue, echantillonne']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, constats: [{ ...nouveau, gravite: 'grave' }], recommandations: [] }), ['x.json : constats[0] (F06) : gravite "grave" hors de bloquant, majeur, mineur, info']);
  assert.deepStrictEqual(erreursDe({ ...COURANTE, skill: { name: 'java', version: '1.2.0' } }), ['x.json : skill : { name: "analyse-projet", version } attendu']);
  assert.deepStrictEqual(lireAnalyse('{', 'x.json').analyse, null);
  const p = lireAnalyse(JSON.stringify(PRECEDENTE)).analyse;
  const autre = { ...COURANTE, sources: [{ id: 'S1', nature: 'depot', nom: 'autre-api', revision: 'abc1234', lecture: 'complete' }] };
  assert.deepStrictEqual(comparer(p, lireAnalyse(JSON.stringify(autre)).analyse), { delta: null, erreurs: ['deux analyses de projets différents : aucune source commune entre acme-api, acme-web et autre-api'] });
  const inconnue = { ...COURANTE, suite: { ...SUITE, decisions: [...SUITE.decisions, { id: 'R09', decision: 'retenue' }] } };
  assert.deepStrictEqual(comparer(p, lireAnalyse(JSON.stringify(inconnue)).analyse).erreurs, ['décision sur R09 : l\'analyse précédente n\'a pas cette recommandation']);
  const autreDate = { ...COURANTE, suite: { ...SUITE, precedente: { ...SUITE.precedente, generatedAt: '2026-09-01T00:00:00Z' } } };
  assert.deepStrictEqual(comparer(p, lireAnalyse(JSON.stringify(autreDate)).analyse).erreurs, ['la suite de l\'analyse courante vise une analyse du 2026-09-01T00:00:00Z, pas celle du 2026-10-20T09:00:00Z']);
  // La ligne de commande refuse de même, sans rien écrire.
  const d = temporaire('refus');
  const r = lancer(ecrire(d, 'p.json', PRECEDENTE), ecrire(d, 'c.json', inconnue));
  assert.deepStrictEqual([r.code, r.sortie, r.erreur], [1, '', 'REFUS  décision sur R09 : l\'analyse précédente n\'a pas cette recommandation']);
  assert.equal(lancer(join(d, 'absent.json'), join(d, 'c.json')).code, 1);
  assert.deepStrictEqual(readdirSync(d).sort(), ['c.json', 'p.json']);
  // L'exemple du module rapport, § 6, est une annexe au schéma 2 qui se lit ; sa suite y est celle de l'exemple.
  const module = lire(join(SPEC, 'modules', 'rapport', 'SKILL.md'));
  const bloc = /## 6\. Annexe `analyse\.json`[\s\S]*?```json\n([\s\S]*?)\n```/.exec(module);
  assert.ok(bloc, 'le bloc JSON de l\'annexe, § 6 du module rapport');
  const exemple = lireAnalyse(bloc[1], 'modules/rapport/SKILL.md § 6');
  assert.deepStrictEqual(exemple.erreurs, []);
  assert.deepStrictEqual([exemple.analyse.schemaVersion, exemple.analyse.skill.version, exemple.analyse.suite.decisions.length], [2, VERSION, 2]);
});

test('la recette du module delta cite des tests qui existent', () => {
  const module = lire(join(SPEC, 'modules', 'delta', 'SKILL.md'));
  const ici = lire(fileURLToPath(import.meta.url)).replace(/\\'/g, '\'');
  const lignes = [...module.matchAll(/^\| (D6\.INV-\d+) \| `tests\/delta\.test\.mjs` : (.+) \|$/gm)];
  assert.deepStrictEqual(lignes.map((m) => m[1]), ['D6.INV-1', 'D6.INV-2', 'D6.INV-3', 'D6.INV-4']);
  for (const [, id, preuves] of lignes) for (const [, titre] of preuves.matchAll(/« ([^»]+) »/g)) assert.ok(ici.includes(`test('${titre}'`), `${id} : « ${titre} »`);
  assert.ok(existsSync(join(SPEC, '..', '..', '.github', 'workflows', 'recette-analyse-projet.yml')), 'la CI de la recette');
});
