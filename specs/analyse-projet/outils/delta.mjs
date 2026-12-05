#!/usr/bin/env node
// Delta de deux analyses d'un même projet (analyse-projet 1.1.0, D6) : l'outil compare l'annexe `analyse.json`
// d'une analyse précédente à celle de l'analyse courante, par identifiant stable, et dit ce que sont devenus
// les constats, résolus, nouveaux, persistants ou de règle changée, l'état de chaque axe avant et après, et,
// pour chaque recommandation de l'analyse précédente, la décision du développeur, recueillie au cadrage de
// l'analyse courante, et le sort de ses constats. Il se lance depuis le clone du dépôt, sur le poste.
//
// Il ne décide rien : les décisions sont celles du développeur, dans le bloc `suite` de l'annexe courante
// (schéma 2) ; sans ce bloc, elles sont inconnues, et le delta le dit. Il ne lit que les deux annexes et
// n'écrit que le delta, à côté du rapport de l'analyse courante, jamais dans le projet analysé (D1.INV-2).
//
//   node specs/analyse-projet/outils/delta.mjs <precedente/analyse.json> <courante/analyse.json> [--sortie <dossier>] [--json]
//
// Sans --sortie, le delta s'écrit à côté de l'annexe courante : delta.json et delta.md. Avec --json, il
// s'écrit sur la sortie standard et rien n'est écrit sur le disque. Codes de sortie : 0 ; 1 pour un refus,
// une annexe hors schéma, deux projets différents, une décision sur une recommandation inconnue ; 2 pour un
// usage incorrect.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const VERSION = '1.1.0';
export const SCHEMAS_ANALYSE = [1, 2];
export const SCHEMA_DELTA = 1;
export const DECISIONS = ['retenue', 'ecartee', 'reportee'];
export const CLASSES = ['resolu', 'nouveau', 'persistant', 'regle_changee'];
export const SORTS = ['suivie', 'en_cours', 'indecidable', 'ecartee', 'reportee', 'sans_decision'];
const GRAVITES = ['bloquant', 'majeur', 'mineur', 'info'];
const ETATS = ['critique', 'a_risque', 'a_surveiller', 'satisfaisant', 'non_evalue', 'echantillonne'];
const LECTURES = ['complete', 'echantillon', 'non_lue'];
const RANG_ETAT = { critique: 0, a_risque: 1, a_surveiller: 2, satisfaisant: 3 };
const SOCLE = 'socle-back-front';
const MOI = 'analyse-projet';

const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const estChaine = (x) => typeof x === 'string' && x.length > 0;
const trier = (xs, cle = (x) => x) => [...xs].sort((a, b) => (cle(a) < cle(b) ? -1 : cle(a) > cle(b) ? 1 : 0));

/**
 * Une annexe `analyse.json`, lue et contrôlée : schéma 1 ou 2, ses sources, ses axes, ses constats et ses
 * recommandations aux valeurs fermées du module `rapport`, et, au schéma 2, son bloc `suite`, les décisions du
 * développeur sur les recommandations de l'analyse précédente. Rend `{ analyse, erreurs }` ; `analyse` est
 * `null` dès qu'une erreur empêche la comparaison.
 */
export function lireAnalyse(texte, nom = 'analyse.json') {
  const erreurs = [];
  const e = (m) => erreurs.push(`${nom} : ${m}`);
  let a;
  try {
    a = JSON.parse(texte.replace(/^﻿/, ''));
  } catch (x) {
    return { analyse: null, erreurs: [`${nom} : JSON illisible (${x.message})`] };
  }
  if (!estObjet(a)) return { analyse: null, erreurs: [`${nom} : un objet attendu`] };
  if (!SCHEMAS_ANALYSE.includes(a.schemaVersion)) e(`schemaVersion ${JSON.stringify(a.schemaVersion)} : ${SCHEMAS_ANALYSE.join(' ou ')} attendu`);
  if (!estChaine(a.generatedAt)) e('generatedAt : une date attendue');
  if (!estObjet(a.skill) || a.skill.name !== MOI || !estChaine(a.skill.version)) e(`skill : { name: "${MOI}", version } attendu`);
  if (!estObjet(a.references) || Object.values(a.references).some((v) => !estChaine(v))) e('references : un objet nom → version attendu');
  if (!Array.isArray(a.sources) || a.sources.length === 0) e('sources : une liste non vide attendue');
  else a.sources.forEach((s, i) => {
    if (!estObjet(s) || !estChaine(s.id) || !estChaine(s.nom) || !estChaine(s.nature)) e(`sources[${i}] : id, nature, nom attendus`);
    else if (!LECTURES.includes(s.lecture)) e(`sources[${i}] : lecture ${JSON.stringify(s.lecture)} hors de ${LECTURES.join(', ')}`);
  });
  if (!Array.isArray(a.axes)) e('axes : une liste attendue');
  else a.axes.forEach((x, i) => {
    if (!estObjet(x) || !estChaine(x.id)) e(`axes[${i}] : id attendu`);
    else if (!ETATS.includes(x.etat)) e(`axes[${i}] (${x.id}) : etat ${JSON.stringify(x.etat)} hors de ${ETATS.join(', ')}`);
  });
  const constats = new Set();
  const stables = new Set();
  if (!Array.isArray(a.constats)) e('constats : une liste attendue');
  else a.constats.forEach((c, i) => {
    if (!estObjet(c) || !estChaine(c.id) || !estChaine(c.stableId) || !estChaine(c.axe) || !estChaine(c.regle)) {
      e(`constats[${i}] : id, stableId, axe, regle attendus`);
      return;
    }
    if (!GRAVITES.includes(c.gravite)) e(`constats[${i}] (${c.id}) : gravite ${JSON.stringify(c.gravite)} hors de ${GRAVITES.join(', ')}`);
    if (constats.has(c.id)) e(`constat ${c.id} en double`);
    if (stables.has(c.stableId)) e(`identifiant stable en double : ${c.stableId}`);
    constats.add(c.id);
    stables.add(c.stableId);
  });
  const recommandations = new Set();
  if (!Array.isArray(a.recommandations)) e('recommandations : une liste attendue');
  else a.recommandations.forEach((r, i) => {
    if (!estObjet(r) || !estChaine(r.id) || !Array.isArray(r.constats)) {
      e(`recommandations[${i}] : id et constats attendus`);
      return;
    }
    if (recommandations.has(r.id)) e(`recommandation ${r.id} en double`);
    recommandations.add(r.id);
    for (const id of r.constats) if (!constats.has(id)) e(`recommandation ${r.id} : constat ${id} inconnu (D4.INV-1)`);
  });
  if (a.schemaVersion === 1) {
    if (a.suite !== undefined) e('suite : le bloc suite demande le schéma 2');
  } else if (a.suite !== undefined && a.suite !== null) {
    const s = a.suite;
    if (!estObjet(s)) e('suite : un objet ou null attendu');
    else {
      if (!estObjet(s.precedente) || !estChaine(s.precedente.generatedAt)) e('suite.precedente : { generatedAt, sources } de l\'analyse précédente attendus');
      else if (!Array.isArray(s.precedente.sources) || s.precedente.sources.some((x) => !estObjet(x) || !estChaine(x.nom) || !estChaine(x.revision))) e('suite.precedente.sources : nom et revision de chaque source de l\'analyse précédente attendus');
      if (!Array.isArray(s.decisions)) e('suite.decisions : une liste attendue');
      else {
        const vues = new Set();
        s.decisions.forEach((d, i) => {
          if (!estObjet(d) || !estChaine(d.id)) {
            e(`suite.decisions[${i}] : id attendu`);
            return;
          }
          if (vues.has(d.id)) e(`suite.decisions : ${d.id} en double`);
          vues.add(d.id);
          if (!DECISIONS.includes(d.decision)) e(`suite.decisions (${d.id}) : decision ${JSON.stringify(d.decision)} hors de ${DECISIONS.join(', ')}`);
          else if (d.decision !== 'retenue' && !estChaine(d.raison)) e(`suite.decisions (${d.id}) : une raison, dans les mots du développeur, pour une recommandation ${d.decision}`);
          if (d.raison !== undefined && d.raison !== null && typeof d.raison !== 'string') e(`suite.decisions (${d.id}) : raison, une chaîne attendue`);
        });
      }
    }
  }
  return { analyse: erreurs.length === 0 ? a : null, erreurs };
}

/** Le skill dont une règle vient : `java:D4.INV-2` → java ; `SC4.INV-3` → socle back-front ; sinon l'analyste lui-même. */
export function skillDeLaRegle(regle) {
  const i = regle.indexOf(':');
  if (i > 0) return regle.slice(0, i);
  if (/^SC\d/.test(regle)) return SOCLE;
  return MOI;
}

/** Les skills dont la version diffère entre deux analyses : le skill lui-même, le socle et les experts référencés. */
export function versionsChangees(p, c) {
  const noms = new Set([MOI, ...Object.keys(p.references), ...Object.keys(c.references)]);
  const version = (a, nom) => (nom === MOI ? a.skill.version : a.references[nom]);
  return trier([...noms].filter((nom) => version(p, nom) !== version(c, nom)));
}

const depotDe = (stableId) => {
  const m = /@([^:]+):/.exec(stableId);
  return m ? m[1] : null;
};
const sensDesEtats = (avant, apres) => {
  if (avant === null) return 'nouveau';
  if (apres === null) return 'disparu';
  if (!(avant in RANG_ETAT) || !(apres in RANG_ETAT)) return 'non_comparable';
  return RANG_ETAT[apres] > RANG_ETAT[avant] ? 'ameliore' : RANG_ETAT[apres] < RANG_ETAT[avant] ? 'degrade' : 'inchange';
};
const decrire = (c) => ({ stableId: c.stableId, id: c.id, axe: c.axe, regle: c.regle, gravite: c.gravite });

/**
 * Le delta de deux analyses du même projet (D6.INV-1 à D6.INV-3). `precedente` et `courante` sont deux annexes
 * lues par `lireAnalyse`. Rend `{ delta, erreurs }` ; `delta` est `null` si les deux analyses ne sont pas
 * comparables : projets différents, ou décisions sur des recommandations que l'analyse précédente n'a pas.
 */
export function comparer(precedente, courante) {
  const erreurs = [];
  const nomsP = new Set(precedente.sources.map((s) => s.nom));
  const communs = courante.sources.filter((s) => nomsP.has(s.nom)).map((s) => s.nom);
  if (communs.length === 0) erreurs.push(`deux analyses de projets différents : aucune source commune entre ${[...nomsP].join(', ')} et ${courante.sources.map((s) => s.nom).join(', ')}`);
  const suite = courante.suite ?? null;
  const recsP = new Map(precedente.recommandations.map((r) => [r.id, r]));
  if (suite) {
    if (suite.precedente.generatedAt !== precedente.generatedAt) erreurs.push(`la suite de l'analyse courante vise une analyse du ${suite.precedente.generatedAt}, pas celle du ${precedente.generatedAt}`);
    for (const d of suite.decisions) if (!recsP.has(d.id)) erreurs.push(`décision sur ${d.id} : l'analyse précédente n'a pas cette recommandation`);
  }
  if (erreurs.length > 0) return { delta: null, erreurs };

  const changees = versionsChangees(precedente, courante);
  const parStableP = new Map(precedente.constats.map((c) => [c.stableId, c]));
  const parStableC = new Map(courante.constats.map((c) => [c.stableId, c]));
  const resolus = [];
  const regleChangee = [];
  const persistants = [];
  for (const c of trier(precedente.constats, (x) => x.stableId)) {
    const apres = parStableC.get(c.stableId);
    if (apres) persistants.push({ ...decrire(c), idApres: apres.id, graviteApres: apres.gravite });
    else if (changees.includes(skillDeLaRegle(c.regle))) regleChangee.push({ ...decrire(c), skill: skillDeLaRegle(c.regle) });
    else resolus.push(decrire(c));
  }
  const nouveaux = trier(courante.constats.filter((c) => !parStableP.has(c.stableId)), (x) => x.stableId).map(decrire);
  const deplacementsProbables = [];
  for (const r of resolus) for (const n of nouveaux) {
    if (r.axe === n.axe && r.regle === n.regle && depotDe(r.stableId) === depotDe(n.stableId) && r.stableId !== n.stableId) deplacementsProbables.push({ resolu: r.stableId, nouveau: n.stableId });
  }
  const etatsP = new Map(precedente.axes.map((x) => [x.id, x.etat]));
  const etatsC = new Map(courante.axes.map((x) => [x.id, x.etat]));
  const axes = trier([...new Set([...etatsP.keys(), ...etatsC.keys()])]).map((id) => {
    const avant = etatsP.get(id) ?? null;
    const apres = etatsC.get(id) ?? null;
    return { id, avant, apres, sens: sensDesEtats(avant, apres) };
  });
  const classeDe = new Map([...resolus.map((c) => [c.stableId, 'resolu']), ...regleChangee.map((c) => [c.stableId, 'regle_changee']), ...persistants.map((c) => [c.stableId, 'persistant'])]);
  const stableDeP = new Map(precedente.constats.map((c) => [c.id, c.stableId]));
  const decisions = new Map((suite?.decisions ?? []).map((d) => [d.id, d]));
  const recommandations = trier(precedente.recommandations, (r) => r.id).map((r) => {
    const d = decisions.get(r.id);
    const classes = { resolus: [], persistants: [], regleChangee: [] };
    for (const id of trier(r.constats, (x) => stableDeP.get(x))) {
      const stable = stableDeP.get(id);
      const classe = classeDe.get(stable);
      if (classe === 'resolu') classes.resolus.push(stable);
      else if (classe === 'persistant') classes.persistants.push(stable);
      else classes.regleChangee.push(stable);
    }
    let sort;
    if (!d) sort = 'sans_decision';
    else if (d.decision !== 'retenue') sort = d.decision;
    else if (classes.persistants.length > 0) sort = 'en_cours';
    else if (classes.resolus.length > 0) sort = 'suivie';
    else sort = 'indecidable';
    return { id: r.id, decision: d?.decision ?? null, raison: d?.raison ?? null, constats: classes, sort };
  });
  const limites = [];
  if (!suite) limites.push(courante.schemaVersion === 1 ? 'annexe courante au schéma 1, sans bloc suite : les décisions du développeur sur les recommandations précédentes sont inconnues' : 'annexe courante sans bloc suite : les décisions du développeur sur les recommandations précédentes sont inconnues');
  if (changees.length > 0) limites.push(`versions changées entre les deux analyses, ${changees.join(', ')} : un constat de ces règles absent de l'analyse courante est de règle changée, pas résolu`);
  if (deplacementsProbables.length > 0) limites.push(`${deplacementsProbables.length} déplacement${deplacementsProbables.length > 1 ? 's' : ''} probable${deplacementsProbables.length > 1 ? 's' : ''}, signalé${deplacementsProbables.length > 1 ? 's' : ''} sans être rapproché${deplacementsProbables.length > 1 ? 's' : ''}`);
  const resume = (a) => ({ generatedAt: a.generatedAt, skill: a.skill, references: a.references, sources: trier(a.sources, (s) => s.id).map((s) => ({ id: s.id, nom: s.nom, revision: s.revision })) });
  return {
    erreurs: [],
    delta: {
      schemaVersion: SCHEMA_DELTA,
      skill: { name: MOI, version: VERSION },
      analyses: { precedente: resume(precedente), courante: resume(courante) },
      sourcesCommunes: trier(communs),
      versionsChangees: changees,
      constats: { resolus, nouveaux, persistants, regleChangee, deplacementsProbables },
      axes,
      recommandations,
      limites,
    },
  };
}

const ETIQUETTE_SORT = { suivie: 'suivie', en_cours: 'en cours', indecidable: 'indécidable, règle changée', ecartee: 'écartée', reportee: 'reportée', sans_decision: 'sans décision' };
const ETIQUETTE_SENS = { ameliore: 'amélioré', degrade: 'dégradé', inchange: 'inchangé', non_comparable: 'non comparable', nouveau: 'nouvel axe', disparu: 'axe non évalué' };
const nombre = (n, mot, pluriel = `${mot}s`) => `${n} ${n > 1 ? pluriel : mot}`;

/** Le rapport d'évolution, en Markdown : les mêmes nombres et les mêmes identifiants que `delta.json` (D6.INV-4). */
export function rapportDelta(delta) {
  const { constats: c, axes, recommandations: recs, analyses } = delta;
  const parSort = SORTS.map((s) => [s, recs.filter((r) => r.sort === s).length]).filter(([, n]) => n > 0);
  const liste = (xs, f) => (xs.length === 0 ? '- aucun\n' : xs.map((x) => `- ${f(x)}\n`).join(''));
  const constat = (x) => `\`${x.stableId}\` (${x.id}, ${x.axe}, ${x.regle}, ${x.gravite})`;
  return [
    '# Évolution entre deux analyses',
    '',
    `**Analyse précédente** : ${analyses.precedente.generatedAt}, ${analyses.precedente.sources.map((s) => `${s.nom} ${s.revision}`).join(', ')}. **Analyse courante** : ${analyses.courante.generatedAt}, ${analyses.courante.sources.map((s) => `${s.nom} ${s.revision}`).join(', ')}. **Versions changées** : ${delta.versionsChangees.length === 0 ? 'aucune' : delta.versionsChangees.join(', ')}.`,
    '',
    '## Synthèse',
    '',
    `${nombre(c.resolus.length, 'constat résolu', 'constats résolus')}, ${nombre(c.nouveaux.length, 'nouveau', 'nouveaux')}, ${nombre(c.persistants.length, 'persistant', 'persistants')}, ${nombre(c.regleChangee.length, 'de règle changée', 'de règle changée')} ; ${nombre(recs.length, 'recommandation précédente', 'recommandations précédentes')}${parSort.length > 0 ? ` : ${parSort.map(([s, n]) => `${n} ${ETIQUETTE_SORT[s]}`).join(', ')}` : ''}.`,
    '',
    '## Axes',
    '',
    '| Axe | Avant | Après | Sens |',
    '|---|---|---|---|',
    ...axes.map((x) => `| ${x.id} | ${x.avant ?? '—'} | ${x.apres ?? '—'} | ${ETIQUETTE_SENS[x.sens]} |`),
    '',
    '## Recommandations précédentes',
    '',
    'La décision est celle du développeur, recueillie au cadrage de l\'analyse courante ; le sort se lit dans ses constats.',
    '',
    '| Recommandation | Décision | Raison | Constats résolus | Persistants | Règle changée | Sort |',
    '|---|---|---|---|---|---|---|',
    ...recs.map((r) => `| ${r.id} | ${r.decision ?? '—'} | ${r.raison ?? '—'} | ${r.constats.resolus.length} | ${r.constats.persistants.length} | ${r.constats.regleChangee.length} | ${ETIQUETTE_SORT[r.sort]} |`),
    '',
    '## Constats résolus',
    '',
    liste(c.resolus, constat).trimEnd(),
    '',
    '## Constats nouveaux',
    '',
    liste(c.nouveaux, constat).trimEnd(),
    '',
    '## Constats persistants',
    '',
    liste(c.persistants, (x) => `${constat(x)} → ${x.idApres}, ${x.graviteApres}`).trimEnd(),
    '',
    '## Constats de règle changée',
    '',
    liste(c.regleChangee, (x) => `${constat(x)} : ${x.skill} a changé de version`).trimEnd(),
    '',
    '## Déplacements probables',
    '',
    liste(c.deplacementsProbables, (x) => `\`${x.resolu}\` → \`${x.nouveau}\`, même axe, même règle, même dépôt : à rapprocher par le développeur`).trimEnd(),
    '',
    '## Limites',
    '',
    liste(delta.limites, (x) => x).trimEnd(),
    '',
  ].join('\n');
}

/** Lit, compare et rend `{ delta, rapport, erreurs }` à partir de deux chemins d'annexe. */
export function delta(cheminPrecedente, cheminCourante) {
  const lireFichier = (chemin) => {
    if (!existsSync(chemin)) return { analyse: null, erreurs: [`${chemin} : fichier absent`] };
    return lireAnalyse(readFileSync(chemin, 'utf8'), chemin);
  };
  const p = lireFichier(cheminPrecedente);
  const c = lireFichier(cheminCourante);
  const erreurs = [...p.erreurs, ...c.erreurs];
  if (erreurs.length > 0) return { delta: null, rapport: null, erreurs };
  const r = comparer(p.analyse, c.analyse);
  if (r.delta === null) return { delta: null, rapport: null, erreurs: r.erreurs };
  return { delta: r.delta, rapport: rapportDelta(r.delta), erreurs: [] };
}

/** Ligne de commande ; rend le code de sortie. */
export function principal(argv, { stdout = (s) => process.stdout.write(s), stderr = (s) => process.stderr.write(s) } = {}) {
  const positionnels = [];
  let sortie = null;
  let json = false;
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--json') json = true;
    else if (a === '--sortie') {
      if (argv[i + 1] === undefined) {
        stderr('usage : delta.mjs <precedente/analyse.json> <courante/analyse.json> [--sortie <dossier>] [--json]\n');
        return 2;
      }
      sortie = argv[i + 1];
      i += 1;
    } else if (a.startsWith('--')) {
      stderr(`option inconnue : ${a}\n`);
      return 2;
    } else positionnels.push(a);
  }
  if (positionnels.length !== 2 || (json && sortie !== null)) {
    stderr('usage : delta.mjs <precedente/analyse.json> <courante/analyse.json> [--sortie <dossier>] [--json]\n');
    return 2;
  }
  const [precedente, courante] = positionnels.map((x) => resolve(x));
  const r = delta(precedente, courante);
  if (r.delta === null) {
    for (const e of r.erreurs) stderr(`REFUS  ${e}\n`);
    return 1;
  }
  const texte = `${JSON.stringify(r.delta, null, 2)}\n`;
  if (json) {
    stdout(texte);
    return 0;
  }
  const dossier = sortie === null ? dirname(courante) : resolve(sortie);
  mkdirSync(dossier, { recursive: true });
  writeFileSync(join(dossier, 'delta.json'), texte);
  writeFileSync(join(dossier, 'delta.md'), r.rapport);
  const c = r.delta.constats;
  stdout(`delta : ${c.resolus.length} résolus, ${c.nouveaux.length} nouveaux, ${c.persistants.length} persistants, ${c.regleChangee.length} de règle changée ; ${r.delta.recommandations.length} recommandations précédentes ; écrit dans ${dossier}\n`);
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = principal(process.argv.slice(2));
}
