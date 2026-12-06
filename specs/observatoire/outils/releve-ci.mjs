#!/usr/bin/env node
// Relevé de la forge (observatoire 1.12.0, D13.INV-7) : le seul outil de l'observatoire qui se connecte au réseau,
// au degré 2 de la règle « Local » (SKILL.md, section 8). Il lit l'API REST de la forge par `gh api`, en lecture
// seule : une adresse relative au dépôt, sans champ, méthode ni corps ; il ne garde de chaque réponse que les champs
// que l'import lit. Il n'ouvre ni le magasin, ni les projets ; il ne lance observatoire.mjs que pour ci importer,
// dans un processus à part, et n'écrit que l'export, par lui.
//
// Usage, depuis le clone, avec gh installé et connecté :
//   node specs/observatoire/outils/releve-ci.mjs relever [--complet] [--depot <propriétaire/nom>]
//   node specs/observatoire/outils/releve-ci.mjs verifier --base <révision> [--depot <propriétaire/nom>]
//   node specs/observatoire/outils/releve-ci.mjs direct [--depot <propriétaire/nom>] [--json]
// relever ajoute à l'export les pull requests fusionnées qu'il ne couvre pas, ou, avec --complet, le refait en
// entier ; verifier refait le relevé des pull requests que l'export ajoute ou change depuis la révision, et les
// compare, entrée par entrée ; direct rend l'état présent de la forge, pull requests ouvertes et leurs contrôles,
// fusionnées que l'export ne couvre pas, sans rien écrire. Le dépôt de la forge se lit dans l'export, ou se donne
// par --depot. Codes de sortie : 0 ; 1 pour un refus ou un écart à la forge ; 2 pour un usage incorrect. Node 20 ou
// plus récent, modules natifs uniquement.

import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..', '..');
const OBSERVATOIRE = join(ICI, 'observatoire.mjs');
/** L'export des contrôles de la CI, tel que l'observatoire le lit (D13.INV-6). */
export const CI = 'observatoire/ci/controles.json';
/** Conclusions d'un contrôle qui refusent un commit, comme l'observatoire les compte. */
export const REFUS_CI = ['failure', 'startup_failure', 'timed_out'];
const DEPOT_FORGE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const SHA = /^[0-9a-f]{40}$/;

// Les filtres de chaque réponse : rien d'autre que ce que l'import et l'état présent lisent.
export const JQ_FUSIONNEES = '.[] | select(.merged_at != null) | {number, merged_at, merge_commit_sha, head: {ref: .head.ref}, base: {repo: {full_name: .base.repo.full_name}}}';
export const JQ_OUVERTES = '.[] | {number, head: {ref: .head.ref, sha: .head.sha}}';
export const JQ_COMMITS = '.[] | {sha}';
export const JQ_CONTROLES = '.check_runs[] | {name, status, conclusion}';

/**
 * Le client de la forge : `gh api`, en lecture seule. Une adresse relative au dépôt, sans champ, méthode ni corps ;
 * `paginer` suit les pages, `jq` filtre chacune. Rend la sortie de gh, en texte. `executer` ne sert qu'à la recette.
 */
export function clientGh(depot, executer = (args) => execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 })) {
  return (adresse, { paginer = false, jq } = {}) => {
    if (!adresse.startsWith(`repos/${depot}/`) || /\s|:\/\/|\.\./.test(adresse)) throw new Error(`adresse « ${adresse} » : une adresse relative au dépôt ${depot} attendue`);
    return executer(['api', adresse, ...(paginer ? ['--paginate'] : []), ...(jq === undefined ? [] : ['--jq', jq])]);
  };
}

/** Une valeur JSON par ligne, comme gh les écrit quand un filtre en rend plusieurs. */
const lignesJson = (texte) => texte.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => JSON.parse(l));

/** L'export du clone, lu sans le contrôler : l'import le contrôle. `null` s'il n'existe pas. */
function exportDu(racine) {
  const chemin = join(racine, ...CI.split('/'));
  if (!existsSync(chemin)) return null;
  try {
    const x = JSON.parse(readFileSync(chemin, 'utf8').replace(/^﻿/, ''));
    return x !== null && typeof x === 'object' && Array.isArray(x.pullRequests) ? x : { illisible: true };
  } catch {
    return { illisible: true };
  }
}

/** Les pull requests fusionnées de la forge, réduites aux champs que l'import lit. */
const fusionnees = (appeler, depot) => lignesJson(appeler(`repos/${depot}/pulls?state=closed&per_page=100`, { paginer: true, jq: JQ_FUSIONNEES }));

/** Les contrôles d'un commit, réduits à leur nom, leur statut et leur conclusion. */
function controlesDe(appeler, depot, sha) {
  if (!SHA.test(sha ?? '')) throw new Error(`empreinte « ${sha} » : 40 chiffres hexadécimaux attendus`);
  return lignesJson(appeler(`repos/${depot}/commits/${sha}/check-runs?per_page=100`, { paginer: true, jq: JQ_CONTROLES }));
}

/** Écrit dans `dossier` le relevé des pull requests données, au format que `ci importer` lit (module `depot`, section 6). */
function releverDans(dossier, appeler, depot, pulls) {
  mkdirSync(join(dossier, 'commits'), { recursive: true });
  mkdirSync(join(dossier, 'controles'), { recursive: true });
  writeFileSync(join(dossier, 'pulls.json'), JSON.stringify(pulls));
  for (const p of pulls) {
    if (!Number.isInteger(p.number) || p.number < 1) throw new Error(`pull request « ${p.number} » : un numéro attendu`);
    const commits = lignesJson(appeler(`repos/${depot}/pulls/${p.number}/commits?per_page=100`, { paginer: true, jq: JQ_COMMITS }));
    writeFileSync(join(dossier, 'commits', `${p.number}.json`), JSON.stringify(commits));
    for (const c of commits) writeFileSync(join(dossier, 'controles', `${c.sha}.json`), JSON.stringify({ check_runs: controlesDe(appeler, depot, c.sha) }));
  }
}

/** `ci importer`, dans un processus à part : l'outil de l'observatoire, hors ligne, traduit le relevé. */
function importer(dossier, cible, ajout) {
  const r = spawnSync(process.execPath, [OBSERVATOIRE, 'ci', 'importer', dossier, ...(ajout ? ['--ajout'] : []), '--sortie', cible], { encoding: 'utf8' });
  return { code: r.status ?? 1, sortie: (r.stdout ?? '').trim(), erreur: (r.stderr ?? '').trim() };
}

/** Le relevé dans un dossier temporaire, effacé quoi qu'il arrive. */
function avecReleve(faire) {
  const dossier = mkdtempSync(join(tmpdir(), 'releve-ci-'));
  try {
    return faire(dossier);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
}

/** Compte les appels à la forge. */
function compter(appeler) {
  const compte = { appels: 0 };
  compte.appeler = (adresse, options) => {
    compte.appels++;
    return appeler(adresse, options);
  };
  return compte;
}

const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;

/** Le dépôt de la forge : celui de --depot, ou celui de l'export ; ils doivent s'accorder. */
function depotDe(demande, x) {
  if (x?.illisible) return { erreur: `${CI} : illisible ; le refaire avec relever --complet --depot <propriétaire/nom>` };
  const depot = demande ?? x?.depot;
  if (typeof depot !== 'string' || !DEPOT_FORGE.test(depot)) return { usage: true, erreur: 'dépôt de la forge inconnu : --depot <propriétaire/nom>, ou un export qui le dit' };
  if (x && x.depot !== depot) return { erreur: `${CI} : export de ${x.depot}, relevé demandé de ${depot} : un seul dépôt` };
  return { depot };
}

/**
 * Le relevé (D13.INV-7) : les pull requests fusionnées que l'export ne couvre pas, ajoutées par `ci importer --ajout` ;
 * avec `complet`, ou sans export, toutes, et l'export refait. Rend `{ code, sortie, erreur, appels }`.
 */
export function relever({ racine = RACINE, depot: demande, complet = false, appeler } = {}) {
  const x = exportDu(racine);
  const d = depotDe(demande, complet && x?.illisible ? null : x);
  if (d.erreur) return { code: d.usage ? 2 : 1, sortie: '', erreur: d.erreur, appels: 0 };
  const compte = compter(appeler ?? clientGh(d.depot));
  const ajout = !complet && x !== null && !x.illisible;
  const couvertes = new Set(ajout ? x.pullRequests.map((p) => p.pr) : []);
  const toutes = fusionnees(compte.appeler, d.depot);
  const aRelever = toutes.filter((p) => !couvertes.has(p.number));
  if (aRelever.length === 0) return { code: 0, sortie: `export à jour : ${pluriel(couvertes.size, 'pull request', 'pull requests')}, aucune à ajouter (${pluriel(compte.appels, 'appel', 'appels')} à la forge)`, erreur: '', appels: compte.appels };
  return avecReleve((dossier) => {
    releverDans(dossier, compte.appeler, d.depot, aRelever);
    const r = importer(dossier, join(racine, ...CI.split('/')), ajout);
    return { ...r, sortie: [`relevé de la forge ${d.depot} : ${pluriel(aRelever.length, 'pull request', 'pull requests')}, ${pluriel(compte.appels, 'appel', 'appels')}`, r.sortie].filter(Boolean).join('\n'), appels: compte.appels };
  });
}

/** Une entrée de l'export, ses clés dans l'ordre du format : deux entrées égales ont le même texte. */
const canonique = (p) => JSON.stringify({ pr: p.pr, branche: p.branche, fusion: p.fusion, commits: (p.commits ?? []).map((c) => ({ sha: c.sha, controles: c.controles, refus: c.refus })) });

/** Ce qui sépare une entrée de l'export de celle que la forge donne. */
function ecarts(deposee, forge) {
  if (!forge) return [`n° ${deposee.pr} : la forge ne la donne pas fusionnée`];
  const e = [];
  if (deposee.branche !== forge.branche) e.push(`n° ${deposee.pr} : branche ${deposee.branche} à l'export, ${forge.branche} à la forge`);
  if (deposee.fusion !== forge.fusion) e.push(`n° ${deposee.pr} : commit de fusion ${String(deposee.fusion).slice(0, 7)} à l'export, ${forge.fusion.slice(0, 7)} à la forge`);
  const shas = (p) => (p.commits ?? []).map((c) => c.sha).join(' ');
  if (shas(deposee) !== shas(forge)) {
    e.push(`n° ${deposee.pr} : commits ${(deposee.commits ?? []).map((c) => String(c.sha).slice(0, 7)).join(', ')} à l'export, ${forge.commits.map((c) => c.sha.slice(0, 7)).join(', ')} à la forge`);
    return e;
  }
  forge.commits.forEach((c, k) => {
    const d = deposee.commits[k];
    if (d.controles !== c.controles || JSON.stringify(d.refus) !== JSON.stringify(c.refus)) e.push(`n° ${deposee.pr}, commit ${c.sha.slice(0, 7)} : ${d.controles} contrôles, refus ${JSON.stringify(d.refus)} à l'export ; ${c.controles}, refus ${JSON.stringify(c.refus)} à la forge`);
  });
  return e;
}

/**
 * La fidélité (D13.INV-7) : les pull requests que l'export de l'arbre de travail ajoute ou change depuis la révision
 * `base`, relevées de nouveau et comparées, entrée par entrée. Rend `{ code, sortie, erreur, appels }`.
 */
export function verifier({ racine = RACINE, base, depot: demande, appeler } = {}) {
  const git = (...args) => execFileSync('git', args, { cwd: racine, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    git('rev-parse', '--verify', '--quiet', `${base}^{commit}`);
  } catch {
    return { code: 1, sortie: '', erreur: `révision « ${base} » introuvable dans l'historique de ${racine}`, appels: 0 };
  }
  const x = exportDu(racine);
  if (x === null || x.illisible) return { code: 1, sortie: '', erreur: `${CI} : ${x === null ? 'absent' : 'illisible'}`, appels: 0 };
  let avant = [];
  try {
    avant = JSON.parse(git('show', `${base}:${CI}`)).pullRequests ?? [];
  } catch {
    avant = [];
  }
  const d = depotDe(demande, x);
  if (d.erreur) return { code: d.usage ? 2 : 1, sortie: '', erreur: d.erreur, appels: 0 };
  const anciennes = new Map(avant.map((p) => [p.pr, canonique(p)]));
  const changees = x.pullRequests.filter((p) => anciennes.get(p.pr) !== canonique(p));
  if (changees.length === 0) return { code: 0, sortie: `fidélité de l'export : aucune entrée ajoutée ni changée depuis ${base}`, erreur: '', appels: 0 };
  const compte = compter(appeler ?? clientGh(d.depot));
  const numeros = new Set(changees.map((p) => p.pr));
  const aRelever = fusionnees(compte.appeler, d.depot).filter((p) => numeros.has(p.number));
  const forge = new Map();
  if (aRelever.length > 0) {
    const r = avecReleve((dossier) => {
      releverDans(dossier, compte.appeler, d.depot, aRelever);
      const cible = join(dossier, 'controles.json');
      const i = importer(dossier, cible, false);
      if (i.code === 0) for (const p of JSON.parse(readFileSync(cible, 'utf8')).pullRequests) forge.set(p.pr, p);
      return i;
    });
    if (r.code !== 0) return { code: 1, sortie: '', erreur: r.erreur, appels: compte.appels };
  }
  const liste = changees.flatMap((p) => ecarts(p, forge.get(p.pr)));
  const quoi = `${pluriel(changees.length, 'pull request ajoutée ou changée', 'pull requests ajoutées ou changées')} depuis ${base}, ${changees.map((p) => `n° ${p.pr}`).join(', ')}`;
  if (liste.length > 0) return { code: 1, sortie: '', erreur: liste.map((e) => `ÉCART  ${e}`).join('\n'), appels: compte.appels };
  return { code: 0, sortie: `fidélité de l'export : ${quoi}, conformes à la forge (${pluriel(compte.appels, 'appel', 'appels')})`, erreur: '', appels: compte.appels };
}

/**
 * L'état présent de la forge (degré 2) : les pull requests ouvertes, la tête de chacune et ses contrôles, et les
 * fusionnées que l'export ne couvre pas. Rien n'est écrit ; ces chiffres ne se citent, ne se versionnent ni ne se
 * comptent.
 */
export function direct({ racine = RACINE, depot: demande, appeler, maintenant = new Date() } = {}) {
  const x = exportDu(racine);
  const d = depotDe(demande, x?.illisible ? null : x);
  if (d.erreur) return { code: d.usage ? 2 : 1, erreur: d.erreur };
  const appel = appeler ?? clientGh(d.depot);
  const ouvertes = lignesJson(appel(`repos/${d.depot}/pulls?state=open&per_page=100`, { paginer: true, jq: JQ_OUVERTES }))
    .sort((a, b) => a.number - b.number)
    .map((p) => {
      const runs = controlesDe(appel, d.depot, p.head.sha);
      return {
        pr: p.number,
        branche: p.head.ref,
        tete: p.head.sha,
        controles: runs.length,
        enCours: runs.filter((r) => r.status !== 'completed' || r.conclusion === null).length,
        refus: [...new Set(runs.filter((r) => REFUS_CI.includes(r.conclusion)).map((r) => r.name))].sort(),
      };
    });
  const couvertes = new Set(x && !x.illisible ? x.pullRequests.map((p) => p.pr) : []);
  const nonRelevees = fusionnees(appel, d.depot).map((p) => p.number).filter((n) => !couvertes.has(n)).sort((a, b) => a - b);
  return { code: 0, etat: { depot: d.depot, lu: maintenant.toISOString(), ouvertes, nonRelevees } };
}

/** L'état présent, en clair. */
export function texteDirect(e) {
  const lignes = [`en direct de la forge ${e.depot}, lu le ${e.lu} ; ni cité, ni versionné, ni compté :`];
  if (e.ouvertes.length === 0) lignes.push('  pull requests ouvertes : aucune');
  for (const p of e.ouvertes) lignes.push(`  #${p.pr} (${p.branche}) : ${pluriel(p.controles, 'contrôle', 'contrôles')}, ${p.enCours} en cours, ${p.refus.length > 0 ? `refusé par ${p.refus.join(', ')}` : 'aucun refus'}`);
  lignes.push(`  fusionnées que l'export ne couvre pas : ${e.nonRelevees.length > 0 ? e.nonRelevees.map((n) => `#${n}`).join(', ') : 'aucune'}`);
  return lignes.join('\n');
}

const USAGE = [
  'Usage, depuis le clone, avec gh installé et connecté :',
  '  node specs/observatoire/outils/releve-ci.mjs relever [--complet] [--depot <propriétaire/nom>]',
  '  node specs/observatoire/outils/releve-ci.mjs verifier --base <révision> [--depot <propriétaire/nom>]',
  '  node specs/observatoire/outils/releve-ci.mjs direct [--depot <propriétaire/nom>] [--json]',
].join('\n');
const OPTIONS = { relever: ['--complet', '--depot'], verifier: ['--base', '--depot'], direct: ['--depot', '--json'] };
const DRAPEAUX = ['--complet', '--json'];

/**
 * Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. `contexte` ne sert qu'à la recette :
 * il remplace la racine du clone, le client de la forge et l'heure.
 */
export function principal(argv, sortie = console.log, erreur = console.error, contexte = {}) {
  const [commande, ...reste] = argv;
  if (!(commande in OPTIONS)) {
    erreur(USAGE);
    return 2;
  }
  const options = {};
  for (let k = 0; k < reste.length; k++) {
    const o = reste[k];
    if (!OPTIONS[commande].includes(o) || o.slice(2) in options) {
      erreur(USAGE);
      return 2;
    }
    if (DRAPEAUX.includes(o)) options[o.slice(2)] = true;
    else if (reste[k + 1] === undefined || reste[k + 1].startsWith('--')) {
      erreur(USAGE);
      return 2;
    } else options[o.slice(2)] = reste[++k];
  }
  if (commande === 'verifier' && options.base === undefined) {
    erreur(USAGE);
    return 2;
  }
  const commun = { racine: contexte.racine ?? RACINE, depot: options.depot, appeler: contexte.appeler };
  let r;
  try {
    if (commande === 'direct') {
      r = direct({ ...commun, maintenant: contexte.maintenant });
      if (r.code === 0) sortie(options.json ? JSON.stringify(r.etat, null, 2) : texteDirect(r.etat));
    } else r = commande === 'relever' ? relever({ ...commun, complet: options.complet === true }) : verifier({ ...commun, base: options.base });
  } catch (x) {
    erreur(`REFUS  forge : ${String(x.stderr ?? '').trim() || x.message}`);
    return 1;
  }
  if (r.sortie) sortie(r.sortie);
  if (r.erreur) erreur(r.code === 2 ? `${r.erreur}\n${USAGE}` : r.erreur.split('\n').map((l) => (/^(REFUS|ÉCART) {2}/.test(l) ? l : `REFUS  ${l}`)).join('\n'));
  return r.code;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) process.exitCode = principal(process.argv.slice(2));
