#!/usr/bin/env node
// Dépôt de tickets de l'orchestrateur C7E (orchestrateur-c7e, D14, depuis 3.12.0). Il se lance depuis le clone du
// dépôt Agent2Prompt ; l'IA de l'orchestrateur ne l'exécute pas : elle en donne les commandes au développeur.
//
// Les dépôts de l'application, son back et son front, objets des tickets, restent intègres : n'y entre que le
// livrable de chaque ticket, que le développeur commite (D14.INV-1). Le dépôt de tickets, un par application, est un
// dépôt Git du poste, sans dépôt distant, jamais poussé : il porte docs/c7e/, docs/demandes/ et docs/sonar/, le skill
// et les réglages de Gemini CLI, qui s'y lance avec les dépôts de l'application inclus, et le sel de l'instance dans
// son répertoire Git commun (D14.INV-2).
//   creer      une fois par application : le dépôt Git, s'il ne l'est pas encore, docs/c7e/depots.json, qui nomme
//              ses dépôts de l'application, et includeDirectories dans .gemini/settings.json ; il ne commite rien ;
//   verifier   la garde que chaque outil qui écrit passe d'abord (D14.INV-3) ;
//   reprendre  une fois par dépôt de l'application qui porte encore des fichiers des systèmes (D14.INV-4) : ces
//              fichiers, à son dernier commit, et le sel, recopiés dans le dépôt de tickets ; le journal de
//              l'orchestrateur complété de ce que l'historique de l'application n'avait pas encore exporté ; le point
//              de reprise, docs/c7e/reprise.json ; le tout commité dans le dépôt de tickets. Rien ne change dans le
//              dépôt de l'application : il liste les chemins à en retirer, par un commit qui reste au développeur.
//
// Usage :
//   node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs creer [--projet <dossier>] --application <nom>=<chemin>...
//   node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs verifier [--projet <dossier>]
//   node <dépôt>/specs/orchestrateur-c7e/outils/depot-tickets.mjs reprendre [--projet <dossier>] --depuis <nom> [--essai]
// <dossier> : le dépôt de tickets, par défaut le dossier courant. Codes de sortie : 0 ; 1 pour un écart ou un refus ;
// 2 pour un usage incorrect. Node 20 ou plus récent, modules natifs uniquement.

import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHEMINS_DES_SYSTEMES, DEPOTS, FORMAT_DEPOTS, dans, depotDeLApplication, depotsDistants, racineGit, verifierDepotDeTickets } from './depots.mjs';
import { FORMAT_REPRISE, REPRISE, SEL, evenementsDesConcepts, exporter, repertoireGitCommun } from './observation.mjs';

export const REGLAGES = '.gemini/settings.json';
const NOM = /^[a-z][a-z0-9-]*$/;

function git(dossier, args, { encoding = 'utf8', env } = {}) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: dossier, encoding, env: env ? { ...process.env, ...env } : process.env, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 256 * 1024 * 1024 });
}

/**
 * Crée, ou complète, le dépôt de tickets d'une application : { erreur } ou { racine, depots, reglages, initialise }.
 * `application` : [{ nom, chemin }], chaque chemin celui d'un dépôt Git, hors du dépôt de tickets ; il s'écrit
 * relatif au dépôt de tickets. Les réglages de Gemini CLI gardent leurs autres clés.
 */
export function creer({ projet = '.', application }) {
  if (!Array.isArray(application) || application.length === 0) return { erreur: 'au moins un --application <nom>=<chemin>' };
  mkdirSync(projet, { recursive: true });
  let initialise = false;
  const englobant = racineGit(projet);
  if (englobant !== null && englobant !== realpathSync.native(projet)) return { erreur: `le dossier est dans l'arbre d'un autre dépôt Git, ${englobant} : le dépôt de tickets est un dépôt à lui, hors de tout autre (D14.INV-1)` };
  if (englobant === null) {
    git(projet, ['init', '-q']);
    initialise = true;
  }
  const racine = racineGit(projet);
  const distants = depotsDistants(racine);
  if (distants.length > 0) return { erreur: `le dossier a un dépôt distant, ${distants.join(', ')} : un dépôt de tickets reste sur le poste (D14.INV-2)` };
  const vus = new Set();
  const lignes = [];
  for (const { nom, chemin } of application) {
    if (!NOM.test(nom ?? '')) return { erreur: `nom « ${nom} » : minuscules et tirets, comme back ou front` };
    if (vus.has(nom)) return { erreur: `nom « ${nom} » donné deux fois` };
    vus.add(nom);
    const absolu = isAbsolute(chemin) ? chemin : resolve(chemin);
    const r = racineGit(absolu);
    if (r === null) return { erreur: `dépôt de l'application « ${nom} » : ${chemin} n'est pas un dépôt Git` };
    if (dans(racine, r) || dans(r, racine)) return { erreur: `dépôt de l'application « ${nom} » : le dépôt de tickets et lui se placent côte à côte, aucun dans l'arbre de l'autre (D14.INV-1)` };
    lignes.push({ nom, chemin: relative(racine, r).split(sep).join('/'), racine: r });
  }
  const fichier = join(racine, DEPOTS);
  mkdirSync(dirname(fichier), { recursive: true });
  writeFileSync(fichier, `${JSON.stringify({ format: FORMAT_DEPOTS, application: lignes.map(({ nom, chemin }) => ({ nom, chemin })) }, null, 2)}\n`);
  const reglages = join(racine, REGLAGES);
  let contenu = {};
  if (existsSync(reglages)) {
    try {
      contenu = JSON.parse(readFileSync(reglages, 'utf8'));
    } catch (x) {
      return { erreur: `${REGLAGES} illisible : ${x.message} ; rien n'est réglé pour Gemini CLI` };
    }
  }
  contenu.context = { ...(contenu.context ?? {}), includeDirectories: lignes.map((l) => l.racine) };
  mkdirSync(dirname(reglages), { recursive: true });
  writeFileSync(reglages, `${JSON.stringify(contenu, null, 2)}\n`);
  return { racine, depots: lignes, reglages: REGLAGES, initialise };
}

/**
 * Reprend les fichiers des systèmes d'un dépôt de l'application dans le dépôt de tickets (D14.INV-4) :
 * { erreur } ou { copies, sel, exportees, concepts, aRetirer, commit } ; `essai` : rien n'est écrit, ni d'un côté
 * ni de l'autre. Refuse un dépôt de l'application dont ces fichiers ne sont pas tous commités, un chemin déjà présent
 * dans le dépôt de tickets, deux sels différents, et un journal que l'historique de l'application ne prolonge pas.
 */
export function reprendre({ projet = '.', depuis, essai = false }) {
  const garde = verifierDepotDeTickets(projet, { application: false });
  if (garde.ecarts.length > 0) return { erreur: garde.ecarts.join(' ; ') };
  const tickets = garde.racine;
  const choisi = depotDeLApplication(garde.application, depuis ?? null);
  if (choisi.erreur) return { erreur: choisi.erreur };
  const { depot } = choisi;
  if (depot.racine === null) return { erreur: `dépôt de l'application « ${depot.nom} » introuvable ou hors de Git : ${depot.chemin}` };
  const app = depot.racine;
  const sale = git(app, ['status', '--porcelain', '--untracked-files=all', '--', ...CHEMINS_DES_SYSTEMES]).split('\n').filter(Boolean);
  if (sale.length > 0) return { erreur: `le dépôt de l'application « ${depot.nom} » a des fichiers des systèmes modifiés ou non suivis, dont ${sale[0].slice(3)} : la reprise lit son dernier commit ; le développeur les commite ou les écarte d'abord` };
  const fichiers = git(app, ['ls-files', '-z', '--', ...CHEMINS_DES_SYSTEMES]).split('\0').filter(Boolean);
  if (fichiers.length === 0) return { erreur: `le dépôt de l'application « ${depot.nom} » ne suit aucun fichier des systèmes : rien à reprendre` };
  const deja = fichiers.filter((f) => existsSync(join(tickets, f)));
  if (deja.length > 0) return { erreur: `${deja[0]} existe déjà dans le dépôt de tickets : une reprise ne recouvre rien ; ${deja.length} chemin(s) en commun` };
  if (existsSync(join(tickets, REPRISE)) && fichiers.includes('docs/c7e/concepts.json')) return { erreur: `${REPRISE} existe déjà : le registre des concepts ne se reprend qu'une fois` };
  // Le sel : celui du dépôt de l'application, recopié ; deux sels différents feraient deux instances.
  const communApp = repertoireGitCommun(app);
  const communTickets = repertoireGitCommun(tickets);
  const selApp = communApp && existsSync(join(communApp, SEL)) ? readFileSync(join(communApp, SEL), 'utf8').trim() : null;
  const selTickets = existsSync(join(communTickets, SEL)) ? readFileSync(join(communTickets, SEL), 'utf8').trim() : null;
  if (selApp && selTickets && selApp !== selTickets) return { erreur: `le dépôt de tickets a déjà un sel, qui n'est pas celui du dépôt de l'application « ${depot.nom} » : deux instances ; rien n'est repris` };
  const commit = git(app, ['rev-parse', 'HEAD']).trim();
  const concepts = evenementsDesConcepts(app);
  if ((concepts.erreurs ?? []).length > 0) return { erreur: concepts.erreurs.join(' ; ') };
  const dossiers = [...new Set(fichiers.map((f) => f.split('/').slice(0, 2).join('/')))].map((d) => `${d}/`);
  const resultat = { copies: fichiers.length, sel: selApp !== null && selTickets === null, concepts: concepts.evenements.length, aRetirer: dossiers, commit: null, exportees: 0 };
  if (essai) return resultat;

  for (const f of fichiers) {
    const cible = join(tickets, f);
    mkdirSync(dirname(cible), { recursive: true });
    writeFileSync(cible, git(app, ['show', `HEAD:${f}`], { encoding: 'buffer' }));
  }
  if (resultat.sel) {
    mkdirSync(join(communTickets, dirname(SEL)), { recursive: true });
    copyFileSync(join(communApp, SEL), join(communTickets, SEL));
  }
  // Le journal repris, complété de ce que l'historique de l'application n'avait pas encore exporté.
  const r = exporter({ projet: tickets, source: app, garde: false });
  if (r.erreurs.length > 0) return { erreur: `${r.erreurs.join(' ; ')} ; les fichiers recopiés restent à examiner dans le dépôt de tickets, non commités` };
  resultat.exportees = r.ajoutees;
  const avecConcepts = fichiers.includes('docs/c7e/concepts.json');
  if (avecConcepts) writeFileSync(join(tickets, REPRISE), `${JSON.stringify({ format: FORMAT_REPRISE, depuis: { depot: depot.nom, commit }, concepts: resultat.concepts }, null, 2)}\n`);
  git(tickets, ['add', '--', ...CHEMINS_DES_SYSTEMES.filter((c) => existsSync(join(tickets, c)))]);
  git(tickets, ['commit', '-q', '-m', `reprise des fichiers des systèmes du dépôt de l'application ${depot.nom}, au commit ${commit.slice(0, 12)}`]);
  resultat.commit = git(tickets, ['rev-parse', 'HEAD']).trim();
  return resultat;
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node depot-tickets.mjs creer [--projet <dossier>] --application <nom>=<chemin>...',
  '  node depot-tickets.mjs verifier [--projet <dossier>]',
  '  node depot-tickets.mjs reprendre [--projet <dossier>] --depuis <nom> [--essai]',
].join('\n');

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const o = { application: [] };
  for (let k = 0; k < reste.length; k++) {
    const a = reste[k];
    if (a === '--essai') o.essai = true;
    else if (a === '--application' && reste[k + 1] !== undefined) {
      const v = reste[++k];
      const i = v.indexOf('=');
      if (i < 1) return (erreur(USAGE), 2);
      o.application.push({ nom: v.slice(0, i), chemin: v.slice(i + 1) });
    } else if (['--projet', '--depuis'].includes(a) && reste[k + 1] !== undefined) o[a.slice(2)] = reste[++k];
    else return (erreur(USAGE), 2);
  }
  const projet = o.projet ?? '.';
  try {
    if (commande === 'creer' && o.application.length > 0) {
      const r = creer({ projet, application: o.application });
      if (r.erreur) return (erreur(r.erreur), 1);
      sortie(`dépôt de tickets ${r.initialise ? 'créé' : 'complété'} : ${r.racine}`);
      for (const d of r.depots) sortie(`  dépôt de l'application ${d.nom} : ${d.chemin}`);
      sortie(`${DEPOTS} écrit ; ${r.reglages} : includeDirectories, les dépôts de l'application dans l'espace de travail de Gemini CLI, lancé depuis le dépôt de tickets ; sans ces réglages : gemini --include-directories ${r.depots.map((d) => d.racine).join(',')}`);
      sortie('rien n\'est commité, et aucun dépôt de l\'application n\'est modifié ; le dépôt de tickets ne reçoit aucun dépôt distant');
      return 0;
    }
    if (commande === 'verifier' && o.application.length === 0 && !o.essai && o.depuis === undefined) {
      const r = verifierDepotDeTickets(projet);
      if (r.ecarts.length > 0) {
        for (const e of r.ecarts) erreur(`ÉCART  ${e}`);
        return 1;
      }
      sortie(`dépôt de tickets conforme : ${r.racine}, sans dépôt distant ; ${r.application.length} dépôt(s) de l'application, ${r.application.map((d) => d.nom).join(', ')}, sans fichier des systèmes`);
      return 0;
    }
    if (commande === 'reprendre' && o.depuis !== undefined && o.application.length === 0) {
      const r = reprendre({ projet, depuis: o.depuis, essai: o.essai === true });
      if (r.erreur) return (erreur(r.erreur), 1);
      const debut = o.essai ? 'essai, rien n\'est écrit : ' : '';
      sortie(`${debut}${r.copies} fichier(s) des systèmes repris${r.sel ? ', et le sel de l\'instance' : ''} ; ${r.concepts} événement(s) du registre des concepts lus dans l'historique de l'application${o.essai ? '' : ` ; ${r.exportees} enveloppe(s) ajoutée(s) au journal ; commité dans le dépôt de tickets : ${r.commit.slice(0, 12)}`}`);
      sortie(`à retirer du dépôt de l'application ${o.depuis}, par un commit du développeur : ${r.aRetirer.join(', ')}`);
      return 0;
    }
    return (erreur(USAGE), 2);
  } catch (x) {
    erreur(x.message);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
