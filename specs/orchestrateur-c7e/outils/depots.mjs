// Dépôt de tickets de l'orchestrateur C7E : sa reconnaissance et sa garde (orchestrateur-c7e, D14, depuis 3.12.0).
//
// Les dépôts de l'application, son back et son front, objets des tickets, restent intègres : n'y entre que le
// livrable de chaque ticket, que le développeur commite (D14.INV-1). Le dépôt de tickets, un par application, est un
// dépôt Git du poste, sans dépôt distant, jamais poussé (D14.INV-2). Il se reconnaît à docs/c7e/depots.json, au
// format fermé orchestrateur-c7e.depots/1, qui nomme ses dépôts de l'application. Chaque outil de l'orchestrateur
// qui écrit le vérifie d'abord, et s'arrête sans rien écrire sur un écart (D14.INV-3). Module natif, sans
// dépendance ; il n'importe aucun autre outil de l'orchestrateur, qui l'importent tous.

import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

export const DEPOTS = 'docs/c7e/depots.json';
export const FORMAT_DEPOTS = 'orchestrateur-c7e.depots/1';
/** Les chemins des fichiers des systèmes, que le dépôt de tickets porte et qu'aucun dépôt de l'application ne suit. */
export const CHEMINS_DES_SYSTEMES = ['docs/c7e', 'docs/demandes', 'docs/sonar'];
/** Ce que l'IA n'écrit jamais dans un dépôt de l'application : les fichiers des systèmes et ceux de l'IA locale. */
export const HORS_LIVRABLE = [...CHEMINS_DES_SYSTEMES.map((c) => `${c}/`), '.gemini/', '.skills/', 'GEMINI.md', '.geminiignore'];
/** Le lieu de ces chemins, dans chaque dépôt de l'application, pour la garde de l'écriture (D14.INV-1). */
export const LIEU_HORS_LIVRABLE = 'application-hors-livrable';

/**
 * Entrées de la méthode propres à l'orchestrateur, depuis 3.12.0 (module depot-tickets, section 3) : l'écriture, dans
 * un dépôt de l'application, de ce qui n'est pas le livrable (D14.INV-1), et toute commande git remote (D14.INV-2). Le
 * noyau commun, outils/noyau.mjs, que le générateur de skills de ticket recopie à l'identique, ne les porte pas :
 * `avecLeDepotDeTickets` les ajoute au bloc du projet, une fois celui-ci vérifié, avec le lieu qu'elles protègent.
 */
export const METHODE_DU_DEPOT_DE_TICKETS = {
  argumentsInterdits: [{ argument: 'remote', programme: 'git', regle: 'orchestrateur-c7e:D14.INV-2' }],
  ecrituresInterdites: [{ lieu: LIEU_HORS_LIVRABLE, regle: 'orchestrateur-c7e:D14.INV-1' }],
};
const NOM = /^[a-z][a-z0-9-]*$/;
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

function git(dossier, ...args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: dossier, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Racine du dépôt Git d'un dossier, chemin réel ; null hors d'un dépôt Git. */
export function racineGit(dossier) {
  try {
    if (!existsSync(dossier)) return null;
    const r = git(dossier, 'rev-parse', '--show-toplevel').trim();
    // Le chemin réel natif : sous Windows, un nom court (RUNNER~1) se développe, comme Git le rend.
    return r ? realpathSync.native(r) : null;
  } catch {
    return null;
  }
}

/** Les dépôts distants d'un dépôt Git, par leur nom ; un tableau vide s'il n'en a pas. */
export function depotsDistants(dossier) {
  try {
    return git(dossier, 'remote').split('\n').map((l) => l.trim()).filter(Boolean);
  } catch {
    return [];
  }
}

/** Le dossier est-il dans l'arbre d'un autre, ou le même ? Les deux chemins réels. */
export const dans = (enfant, parent) => enfant === parent || enfant.startsWith(`${parent}${sep}`);

/**
 * Écarts d'un docs/c7e/depots.json à son format fermé : { format, application: [{ nom, chemin }] }, au moins un
 * dépôt de l'application, des noms en minuscules et tirets, distincts, des chemins relatifs au dépôt de tickets ou
 * absolus.
 */
export function ecartsDesDepots(x) {
  if (!estObjet(x)) return [`${DEPOTS} : objet JSON attendu`];
  const e = [];
  for (const k of Object.keys(x)) if (!['format', 'application'].includes(k)) e.push(`${DEPOTS} : clé inconnue ${k}`);
  if (x.format !== FORMAT_DEPOTS) e.push(`${DEPOTS} : format « ${x.format} », attendu ${FORMAT_DEPOTS}`);
  if (!Array.isArray(x.application) || x.application.length === 0) return [...e, `${DEPOTS} : application, un tableau d'au moins un dépôt de l'application`];
  const vus = new Set();
  x.application.forEach((d, i) => {
    const ou = `${DEPOTS}, application[${i}]`;
    if (!estObjet(d)) return e.push(`${ou} : objet attendu, { nom, chemin }`);
    for (const k of Object.keys(d)) if (!['nom', 'chemin'].includes(k)) e.push(`${ou} : clé inconnue ${k}`);
    if (typeof d.nom !== 'string' || !NOM.test(d.nom)) e.push(`${ou} : nom en minuscules et tirets, comme back ou front`);
    else if (vus.has(d.nom)) e.push(`${ou} : nom « ${d.nom} » déjà pris`);
    else vus.add(d.nom);
    if (typeof d.chemin !== 'string' || d.chemin === '') e.push(`${ou} : chemin du dépôt de l'application, relatif au dépôt de tickets ou absolu`);
  });
  return e;
}

/**
 * Les dépôts de l'application d'un dépôt de tickets : { ecarts, application: [{ nom, chemin, racine }] }, `chemin`
 * tel que le fichier le dit, `racine` le chemin réel de son dépôt Git, null s'il n'en est pas un.
 */
export function lireDepots(projet = '.') {
  const chemin = join(projet, DEPOTS);
  if (!existsSync(chemin)) return { ecarts: [`pas un dépôt de tickets : ${DEPOTS} absent ; créez-le par depot-tickets.mjs creer (D14.INV-2)`], application: [] };
  let x;
  try {
    x = JSON.parse(readFileSync(chemin, 'utf8').replace(/^﻿/, ''));
  } catch (err) {
    return { ecarts: [`${DEPOTS} illisible : ${err.message}`], application: [] };
  }
  const ecarts = ecartsDesDepots(x);
  if (ecarts.length > 0) return { ecarts, application: [] };
  return { ecarts: [], application: x.application.map((d) => ({ nom: d.nom, chemin: d.chemin, racine: racineGit(isAbsolute(d.chemin) ? d.chemin : resolve(projet, d.chemin)) })) };
}

/** Fichiers des systèmes qu'un dépôt de l'application suit, ou porte dans son arbre de travail. */
export function fichiersDesSystemes(racine) {
  const suivis = git(racine, 'ls-files', '--', ...CHEMINS_DES_SYSTEMES).split('\n').filter(Boolean);
  const presents = git(racine, 'status', '--porcelain', '--untracked-files=all', '--', ...CHEMINS_DES_SYSTEMES).split('\n').filter(Boolean).map((l) => l.slice(3));
  return [...new Set([...suivis, ...presents])];
}

/**
 * Garde du dépôt de tickets (D14.INV-3) : { ecarts, application, racine }. Un dépôt Git, sans dépôt distant, qui
 * porte docs/c7e/depots.json ; chacun de ses dépôts de l'application présent, dépôt Git hors du dépôt de tickets, qui
 * ne le contient pas et ne suit ni ne porte aucun fichier des systèmes. `application` : false pour ne pas examiner les
 * dépôts de l'application, comme pendant une reprise, avant que le développeur en retire les fichiers repris.
 */
export function verifierDepotDeTickets(projet = '.', { application = true } = {}) {
  const racine = racineGit(projet);
  if (racine === null) return { ecarts: [`${projet} n'est pas un dépôt Git : le dépôt de tickets est un dépôt Git du poste (D14.INV-2)`], application: [], racine: null };
  const ecarts = [];
  const distants = depotsDistants(racine);
  if (distants.length > 0) ecarts.push(`le dépôt de tickets a un dépôt distant, ${distants.join(', ')} : il reste sur le poste et ne se pousse jamais (D14.INV-2) ; retirez-le par git remote remove`);
  const lus = lireDepots(racine);
  ecarts.push(...lus.ecarts);
  if (application) {
    for (const d of lus.application) {
      if (d.racine === null) {
        ecarts.push(`dépôt de l'application « ${d.nom} » introuvable ou hors de Git : ${d.chemin}`);
        continue;
      }
      if (dans(racine, d.racine)) {
        ecarts.push(`le dépôt de tickets est dans l'arbre du dépôt de l'application « ${d.nom} » : il y serait un ajout ; placez-le à côté (D14.INV-1)`);
        continue;
      }
      if (dans(d.racine, racine)) {
        ecarts.push(`le dépôt de l'application « ${d.nom} » est dans l'arbre du dépôt de tickets : placez-les côte à côte`);
        continue;
      }
      const fichiers = fichiersDesSystemes(d.racine);
      if (fichiers.length > 0) {
        const n = fichiers.length;
        ecarts.push(`le dépôt de l'application « ${d.nom} » suit ou porte ${n} fichier${n > 1 ? 's' : ''} des systèmes, dont ${fichiers[0]} : ils vont au dépôt de tickets, par depot-tickets.mjs reprendre, puis le développeur les en retire par un commit (D14.INV-1)`);
      }
    }
  }
  return { ecarts, application: lus.application, racine };
}

/** Le dépôt de l'application d'un nom, ou le seul s'il n'y en a qu'un : { depot } ou { erreur }. */
export function depotDeLApplication(application, nom = null) {
  if (nom === null) {
    if (application.length === 1) return { depot: application[0] };
    return { erreur: `plusieurs dépôts de l'application, ${application.map((d) => d.nom).join(', ')} : --depot <nom> requis` };
  }
  const d = application.find((x) => x.nom === nom);
  return d ? { depot: d } : { erreur: `dépôt de l'application « ${nom} » inconnu ; ${application.map((x) => x.nom).join(', ')}` };
}

/** Les chemins hors livrable des dépôts de l'application, absolus, pour la garde de l'écriture (D14.INV-1). */
export function lieuxHorsLivrable(projet = '.') {
  const lus = lireDepots(projet);
  return lus.application.filter((d) => d.racine !== null).flatMap((d) => HORS_LIVRABLE.map((c) => (c.endsWith('/') ? `${join(d.racine, c)}${sep}` : join(d.racine, c))));
}

/**
 * Le bloc vérifié du projet, pour la garde d'une session ou d'un kit : le lieu hors livrable de chaque dépôt de
 * l'application, et les entrées de la méthode du dépôt de tickets, en tête des listes du projet. Leurs règles, celles
 * du dépôt, ne se dérogent pas (D13.INV-3) ; le bloc du fichier d'invariants ne change pas.
 */
export function avecLeDepotDeTickets(bloc, projet = '.') {
  const entrees = { ...bloc.entrees };
  for (const [liste, ajout] of Object.entries(METHODE_DU_DEPOT_DE_TICKETS)) entrees[liste] = [...ajout, ...(bloc.entrees?.[liste] ?? [])];
  return { ...bloc, lieux: { ...bloc.lieux, [LIEU_HORS_LIVRABLE]: lieuxHorsLivrable(projet) }, entrees };
}

/** Chemin d'un fichier, relatif à une racine, en barres obliques. */
export const relatifA = (racine, chemin) => relative(racine, chemin).split(sep).join('/');
