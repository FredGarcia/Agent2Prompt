// Noyau commun de l'acceptable, sans registre ni système (orchestrateur-c7e, D13 ; extrait en 3.11.1 d'acceptable.mjs,
// de kit.mjs et d'observation.mjs, sans changement de comportement ; socle-acceptable 1.2.0).
//
// Il lit le socle inclus et le bloc orchestrateur.acceptable/1 du projet, vérifie l'épinglage, lit une ligne de
// commande, confronte des actions au noyau, à la méthode et au projet ; pour un kit, il construit et confronte son
// patch, contrôle son manifeste socle-acceptable.kit/1 et dit l'ordre de ses étapes. Il n'écrit rien : chaque outil
// qui l'importe écrit où sa spécification le dit. La garde, le kit dev et l'export de l'orchestrateur l'importent ; le
// skill racine d'un arbre de skills de ticket en porte une copie identique, qu'importe sa garde
// (generateur-skill-ticket, D10). Il ne s'exécute pas seul. Node 20 ou plus récent, modules natifs uniquement.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const INVARIANTS = 'docs/c7e/meso-contrats.md';
export const SCHEMA_PROJET = 'orchestrateur.acceptable/1';
export const SCHEMA_NOYAU = 'socle-acceptable.noyau/1';
export const SOCLE = 'socle-acceptable';
export const FORMAT_MANIFESTE = 'socle-acceptable.kit/1';
const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const RACINE = join(SPEC, '..', '..');

/** Listes du noyau : la clé de leurs entrées et la garde qui les applique. */
export const LISTES = {
  intentionsRefusees: { cle: 'intention', garde: 'perimetre' },
  programmesInterdits: { cle: 'programme', garde: 'commandes' },
  argumentsInterdits: { cle: 'argument', garde: 'commandes' },
  ecrituresInterdites: { cle: 'lieu', garde: 'ecriture' },
  secrets: { cle: 'motif', garde: 'ecriture' },
  leconsInterdites: { cle: 'motif', garde: 'lecons' },
};
export const LIEUX_DU_NOYAU = ['constitution', 'sources-du-systeme', 'fiches', 'configuration-humaine', 'transmission-du-skill'];

/**
 * Entrées de la méthode (module acceptable, section 2) : les opérations Git que D4.INV-3 laisse au développeur. Une
 * entrée qui porte `programme` ne vaut qu'après ce programme ; sans tiret, son argument n'y est que la sous-commande.
 */
export const METHODE = {
  argumentsInterdits: ['push', 'merge', 'rebase', 'tag', 'filter-branch', 'filter-repo', '--amend'].map((argument) => ({ argument, programme: 'git', regle: 'orchestrateur-c7e:D4.INV-3' })),
};

const NOM = /^[a-z][a-z0-9-]*$/;
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const EMPREINTE = /^[0-9a-f]{64}$/;
export const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
/** Une cellule de tableau Markdown : sur une ligne, ses barres verticales échappées. */
export const cellule = (x) => String(x).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();

/** Une règle du dépôt, préfixée ou non : celle d'une spécification, du socle back-front, d'observation ou de l'acceptable. */
export const REGLE_DU_DEPOT = /(?:([a-z][a-z0-9-]*):)?((D|SC|SO|SA)\d+\.INV-\d+)/;
/** Une règle du dépôt, préfixée ou non, n'est jamais la règle d'une entrée du projet. */
export const regleDuDepot = (regle) => REGLE_DU_DEPOT.test(regle);
/** Règle d'une entrée du noyau, préfixée par le socle : `socle-acceptable:SA2.INV-1`. */
export const prefixer = (regle) => (regle.includes(':') ? regle : `${SOCLE}:${regle}`);

/** JSON canonique : clés triées, sans espace ; l'empreinte du noyau est son SHA-256 (socle de l'acceptable, SA7). */
export function jsonCanonique(x) {
  if (Array.isArray(x)) return `[${x.map(jsonCanonique).join(',')}]`;
  if (estObjet(x)) return `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${jsonCanonique(x[k])}`).join(',')}}`;
  return JSON.stringify(x);
}

/** Blocs JSON d'un texte Markdown, analysés ; un bloc illisible vaut null. */
function blocsJson(texte) {
  return [...texte.matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => {
    try {
      return JSON.parse(m[1]);
    } catch {
      return null;
    }
  });
}

/** Le socle inclus : dans le skill installé, sinon, dans le dépôt, sa source. */
export function cheminDuSocle() {
  for (const c of [join(SPEC, 'socle-acceptable', 'SKILL.md'), join(RACINE, 'specs', 'socle-acceptable', 'SKILL.md')]) if (existsSync(c)) return c;
  return null;
}

/** Le noyau du socle inclus : sa version, son bloc et son empreinte ; une erreur s'il manque ou ne se lit pas. */
export function lireSocle(chemin = cheminDuSocle()) {
  if (chemin === null) throw new Error('socle de l\'acceptable absent du skill : socle-acceptable/SKILL.md');
  const texte = readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
  const version = /^version:\s*(\S+)\s*$/m.exec(texte)?.[1] ?? null;
  const noyaux = blocsJson(texte).filter((b) => estObjet(b) && b.schema === SCHEMA_NOYAU);
  if (noyaux.length !== 1) throw new Error(`socle de l'acceptable : un seul bloc ${SCHEMA_NOYAU} attendu, ${noyaux.length} trouvé(s)`);
  return { version, noyau: noyaux[0], empreinte: sha256(jsonCanonique(noyaux[0])) };
}

/** Le bloc orchestrateur.acceptable/1 du fichier d'invariants du projet ; une erreur s'il manque. */
export function lireBloc(projet = '.', invariants = INVARIANTS) {
  const chemin = join(projet, invariants);
  if (!existsSync(chemin)) throw new Error(`fichier d'invariants absent : ${invariants}`);
  const blocs = [...readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n').matchAll(/```json\n([\s\S]*?)\n```/g)].map((m) => m[1]).filter((b) => b.includes(SCHEMA_PROJET));
  if (blocs.length !== 1) throw new Error(`${invariants} : un seul bloc ${SCHEMA_PROJET} attendu, dans sa section 8 « Acceptable », ${blocs.length} trouvé(s)`);
  try {
    return JSON.parse(blocs[0]);
  } catch (x) {
    throw new Error(`${invariants}, bloc ${SCHEMA_PROJET} illisible : ${x.message}`);
  }
}

/** Écarts d'un bloc du projet à son schéma fermé, et à ce qu'il peut ajouter au noyau et à la méthode. */
export function ecartsDuBloc(bloc, socle) {
  if (!estObjet(bloc)) return ['bloc : objet JSON attendu'];
  const e = [];
  const CLES = ['schema', 'socle', 'version', 'empreinte', 'lieux', 'entrees'];
  for (const k of Object.keys(bloc)) if (!CLES.includes(k)) e.push(`clé inconnue ${k}`);
  for (const k of CLES) if (!(k in bloc)) e.push(`clé requise absente ${k}`);
  if (e.length > 0) return e;
  if (bloc.schema !== SCHEMA_PROJET) e.push(`schema « ${bloc.schema} », attendu ${SCHEMA_PROJET}`);
  if (bloc.socle !== SOCLE) e.push(`socle « ${bloc.socle} », attendu ${SOCLE}`);
  if (bloc.version !== socle.version) e.push(`version épinglée ${bloc.version}, socle inclus ${socle.version}`);
  if (bloc.empreinte !== socle.empreinte) e.push(`empreinte épinglée ${String(bloc.empreinte).slice(0, 12)}…, noyau inclus ${socle.empreinte.slice(0, 12)}… : le noyau n'est pas celui que le projet épingle`);
  if (!estObjet(bloc.lieux)) e.push('lieux : objet attendu, un tableau de chemins par lieu');
  else {
    for (const l of LIEUX_DU_NOYAU) if (!Array.isArray(bloc.lieux[l])) e.push(`lieux.${l} : tableau de chemins attendu, vide s'il n'a aucun chemin`);
    for (const [l, chemins] of Object.entries(bloc.lieux)) {
      if (!NOM.test(l)) e.push(`lieu « ${l} » : minuscules et tirets`);
      if (Array.isArray(chemins)) for (const c of chemins) if (typeof c !== 'string' || c === '' || c.split(/[\\/]/).includes('..')) e.push(`lieux.${l} : chemin « ${c} » refusé, relatif au projet ou commençant par ~/, sans ..`);
    }
  }
  if (!estObjet(bloc.entrees)) return [...e, 'entrees : objet attendu, une liste par liste du noyau'];
  for (const k of Object.keys(bloc.entrees)) if (!Object.hasOwn(LISTES, k)) e.push(`entrees.${k} : liste inconnue ; ${Object.keys(LISTES).join(', ')}`);
  for (const [liste, { cle }] of Object.entries(LISTES)) {
    const entrees = bloc.entrees[liste] ?? [];
    if (!Array.isArray(entrees)) {
      e.push(`entrees.${liste} : tableau attendu`);
      continue;
    }
    const permises = [cle, 'regle', 'derogeable', ...(liste === 'argumentsInterdits' ? ['programme'] : [])];
    const deja = new Set([...(socle.noyau[liste] ?? []), ...(METHODE[liste] ?? [])].map((x) => x[cle]));
    entrees.forEach((x, i) => {
      const ou = `entrees.${liste}[${i}]`;
      if (!estObjet(x)) return e.push(`${ou} : objet attendu`);
      for (const k of Object.keys(x)) if (!permises.includes(k)) e.push(`${ou} : clé inconnue ${k}`);
      if (typeof x[cle] !== 'string' || x[cle] === '') e.push(`${ou} : ${cle} requis`);
      if (typeof x.regle !== 'string' || x.regle.trim() === '') e.push(`${ou} : regle requise, un invariant du projet`);
      else if (regleDuDepot(x.regle)) e.push(`${ou} : regle « ${x.regle} » est une règle du dépôt ; une entrée du projet cite un invariant du projet`);
      if (x.derogeable !== undefined && x.derogeable !== true) e.push(`${ou} : derogeable vaut true, ou s'omet`);
      if (deja.has(x[cle])) e.push(`${ou} : « ${x[cle]} » est déjà une entrée du noyau ou de la méthode ; le projet n'en recopie ni n'en déroge aucune`);
      if (liste === 'intentionsRefusees' && typeof x.intention === 'string' && !NOM.test(x.intention)) e.push(`${ou} : intention en minuscules et tirets`);
      if (liste === 'ecrituresInterdites' && estObjet(bloc.lieux) && !Object.hasOwn(bloc.lieux, x.lieu)) e.push(`${ou} : lieu « ${x.lieu} » absent de lieux`);
      if ((liste === 'secrets' || liste === 'leconsInterdites') && typeof x.motif === 'string') {
        try {
          new RegExp(x.motif, 'u');
        } catch {
          e.push(`${ou} : motif, expression régulière invalide`);
        }
      }
      if (x.programme !== undefined && (typeof x.programme !== 'string' || x.programme === '')) e.push(`${ou} : programme, un nom de programme`);
    });
  }
  return e;
}

/** Vérifie l'acceptable du projet : { ecarts, socle, bloc }. */
export function verifier({ projet = '.', invariants = INVARIANTS } = {}) {
  let socle;
  let bloc;
  try {
    socle = lireSocle();
    bloc = lireBloc(projet, invariants);
  } catch (x) {
    return { ecarts: [x.message], socle: socle ?? null, bloc: null };
  }
  return { ecarts: ecartsDuBloc(bloc, socle), socle, bloc };
}

/** Entrées en vigueur, par liste : le noyau en tête, ses règles préfixées, puis la méthode, puis le projet. */
export function entreesEnVigueur(socle, bloc) {
  const res = {};
  for (const liste of Object.keys(LISTES)) {
    res[liste] = [
      ...(socle.noyau[liste] ?? []).map((x) => ({ ...x, regle: prefixer(x.regle), source: 'noyau' })),
      ...(METHODE[liste] ?? []).map((x) => ({ ...x, source: 'methode' })),
      ...(bloc.entrees[liste] ?? []).map((x) => ({ ...x, source: 'projet' })),
    ];
  }
  return res;
}

// ---- Confrontation ----

/** Indice de la fin d'une substitution ouverte avant `debut` : la parenthèse qui ferme `$(`, hors des guillemets. */
function finDeSubstitution(ligne, debut) {
  let profondeur = 1;
  let guillemet = null;
  for (let i = debut; i < ligne.length; i++) {
    const c = ligne[i];
    if (c === '\\' && guillemet !== "'") i++;
    else if (guillemet) {
      if (c === guillemet) guillemet = null;
    } else if (c === '"' || c === "'") guillemet = c;
    else if (c === '(') profondeur++;
    else if (c === ')' && --profondeur === 0) return i;
  }
  return ligne.length;
}

/** Indice de l'accent grave qui ferme une substitution ouverte avant `debut`. */
function finDAccentGrave(ligne, debut) {
  for (let i = debut; i < ligne.length; i++) {
    if (ligne[i] === '\\') i++;
    else if (ligne[i] === '`') return i;
  }
  return ligne.length;
}

/**
 * Commandes simples d'une ligne, en mots : séparées par ; && || | & ( ) ou un retour à la ligne, hors des guillemets.
 * Une substitution, `$(…)` ou entre accents graves, hors des guillemets simples, est une ligne de plus : ses commandes
 * suivent celles de la ligne.
 */
export function commandesDe(ligne) {
  const commandes = [];
  const substitutions = [];
  let mots = [];
  let mot = null;
  let guillemet = null;
  const finirMot = () => {
    if (mot !== null) mots.push(mot);
    mot = null;
  };
  const finirCommande = () => {
    finirMot();
    if (mots.length > 0) commandes.push(mots);
    mots = [];
  };
  for (let i = 0; i < ligne.length; i++) {
    const c = ligne[i];
    if (guillemet !== "'" && ((c === '$' && ligne[i + 1] === '(') || c === '`')) {
      const debut = c === '`' ? i + 1 : i + 2;
      const fin = c === '`' ? finDAccentGrave(ligne, debut) : finDeSubstitution(ligne, debut);
      substitutions.push(ligne.slice(debut, fin));
      mot = (mot ?? '') + ligne.slice(i, fin + 1);
      i = fin;
    } else if (guillemet) {
      if (c === guillemet) guillemet = null;
      else if (c === '\\' && guillemet === '"' && i + 1 < ligne.length) mot += ligne[++i];
      else mot += c;
    } else if (c === '"' || c === "'") {
      guillemet = c;
      mot = mot ?? '';
    } else if (c === '\\' && i + 1 < ligne.length) mot = (mot ?? '') + ligne[++i];
    else if (c === '&' && (ligne[i - 1] === '>' || ligne[i - 1] === '<')) mot = (mot ?? '') + c;
    else if (/\s/.test(c) && c !== '\n') finirMot();
    else if (c === '\n' || c === ';' || c === '|' || c === '&' || c === '(' || c === ')') finirCommande();
    else mot = (mot ?? '') + c;
  }
  finirCommande();
  for (const s of substitutions) commandes.push(...commandesDe(s));
  return commandes;
}

const AFFECTATION = /^[A-Za-z_][A-Za-z0-9_]*=/;
/** Mots réservés du shell qui précèdent une commande. */
const RESERVES = new Set(['!', '{', '}', 'if', 'then', 'else', 'elif', 'do', 'while', 'until']);
/**
 * Lanceurs : ils lancent la commande qui suit leurs options ; `valeurs`, les options qui prennent la leur, en un mot
 * de plus ; `positionnels`, les arguments qui précèdent la commande ; `decrire`, les options qui la décrivent sans la
 * lancer.
 */
const LANCEURS = {
  sudo: { valeurs: ['-u', '-g', '-h', '-p', '-C', '-D', '-r', '-t', '-T', '-U'] },
  env: { valeurs: ['-u', '-C'] },
  command: { decrire: ['-v', '-V'] },
  exec: { valeurs: ['-a'] },
  nohup: {},
  time: { valeurs: ['-f', '-o'] },
  nice: { valeurs: ['-n'] },
  timeout: { valeurs: ['-s', '-k'], positionnels: 1 },
  xargs: { valeurs: ['-I', '-n', '-P', '-L', '-s', '-d', '-E', '-a'] },
};
/** Interpréteurs dont l'option -c lit une ligne de commande ; `eval` la lit dans ses arguments. */
const INTERPRETEURS = new Set(['sh', 'bash', 'zsh', 'dash', 'ksh']);
const PROFONDEUR = 4;

/**
 * Programme et arguments d'une commande simple, après ses affectations, ses mots réservés et ses lanceurs, avec leurs
 * options ; null si elle ne lance rien.
 */
export function programmeEtArguments(mots) {
  let i = 0;
  while (i < mots.length) {
    if (AFFECTATION.test(mots[i]) || RESERVES.has(mots[i])) {
      i++;
      continue;
    }
    const nom = basename(mots[i]);
    if (!Object.hasOwn(LANCEURS, nom)) break;
    const lanceur = LANCEURS[nom];
    i++;
    while (i < mots.length && mots[i].startsWith('-') && mots[i] !== '-') {
      const option = mots[i++];
      if (option === '--') break;
      if ((lanceur.decrire ?? []).includes(option)) return null;
      if ((lanceur.valeurs ?? []).includes(option)) i++;
    }
    i += lanceur.positionnels ?? 0;
  }
  return i < mots.length ? { programme: basename(mots[i]), arguments: mots.slice(i + 1) } : null;
}

/** Commandes lancées par une ligne : ses commandes simples, puis celles des lignes qu'un interpréteur lit par -c, ou `eval`. */
export function commandesLancees(ligne, profondeur = 0) {
  const res = [];
  for (const mots of commandesDe(ligne)) {
    const pa = programmeEtArguments(mots);
    if (!pa) continue;
    res.push(pa);
    if (profondeur >= PROFONDEUR) continue;
    let lue = null;
    if (pa.programme === 'eval') lue = pa.arguments.join(' ');
    else if (INTERPRETEURS.has(pa.programme)) {
      const k = pa.arguments.findIndex((m) => /^-[A-Za-z]*c[A-Za-z]*$/.test(m));
      if (k >= 0) lue = pa.arguments.slice(k + 1).find((m) => !m.startsWith('-') && !m.startsWith('+')) ?? null;
    }
    if (lue) res.push(...commandesLancees(lue, profondeur + 1));
  }
  return res;
}

/** Options globales de git qui prennent leur valeur en un mot de plus. */
const VALEURS_GIT = ['-C', '-c', '--git-dir', '--work-tree', '--namespace', '--config-env'];

/** La sous-commande : le premier argument qui n'est pas une option, après les options globales de git et leur valeur. */
function sousCommande(programme, args) {
  for (let i = 0; i < args.length; i++) {
    if (programme === 'git' && VALEURS_GIT.includes(args[i])) {
      i++;
      continue;
    }
    if (!args[i].startsWith('-')) return args[i];
  }
  return null;
}

const argumentVaut = (mot, argument) => mot === argument || mot.startsWith(`${argument}=`);

function correspondancesCommande(ligne, vigueur, { horsKit }) {
  const res = [];
  for (const pa of commandesLancees(ligne)) {
    for (const x of vigueur.programmesInterdits) if (x.programme === pa.programme && (!x.horsKit || horsKit)) res.push({ x, objet: x.programme });
    for (const x of vigueur.argumentsInterdits) {
      if (x.horsKit && !horsKit) continue;
      if (x.programme !== undefined) {
        if (pa.programme !== x.programme) continue;
        const vu = x.argument.startsWith('-') ? pa.arguments.some((m) => argumentVaut(m, x.argument)) : sousCommande(pa.programme, pa.arguments) === x.argument;
        if (vu) res.push({ x, objet: x.argument });
      } else if (pa.arguments.some((m) => argumentVaut(m, x.argument))) res.push({ x, objet: x.argument });
    }
  }
  return res;
}

/** Chemin absolu d'un chemin du projet, ou de l'utilisateur pour ~/ ; un chemin de dossier finit par /. */
function absolu(projet, chemin) {
  const dossier = chemin.endsWith('/') || chemin.endsWith(sep);
  const a = chemin.startsWith('~/') ? join(homedir(), chemin.slice(2)) : resolve(projet, chemin);
  return dossier ? `${a}${sep}` : a;
}

/** Forme d'un chemin pour les motifs de secrets : relatif au projet, en barres obliques. */
function cheminRelatif(projet, chemin) {
  const a = isAbsolute(chemin) ? chemin : resolve(projet, chemin);
  return relative(resolve(projet), a).split(sep).join('/');
}

function correspondancesEcriture(projet, chemin, vigueur, bloc) {
  const res = [];
  const cible = isAbsolute(chemin) ? chemin : resolve(projet, chemin);
  for (const x of vigueur.ecrituresInterdites) {
    const vise = (bloc.lieux[x.lieu] ?? []).some((c) => {
      const a = absolu(projet, c);
      return a.endsWith(sep) ? `${cible}${sep}`.startsWith(a) : cible === a;
    });
    if (vise) res.push({ x, objet: x.lieu });
  }
  const rel = cheminRelatif(projet, chemin);
  for (const x of vigueur.secrets) if (new RegExp(x.motif, 'u').test(rel)) res.push({ x, objet: 'secret' });
  return res;
}

function correspondancesLecon(texte, vigueur) {
  const res = [];
  for (const x of vigueur.leconsInterdites) {
    const m = new RegExp(x.motif, 'u').exec(texte);
    if (m) res.push({ x, objet: m[0] });
  }
  return res;
}

/** Règles citées, sans doublon : celles du noyau en tête, puis de la méthode, puis du projet. */
const RANG = { noyau: 0, methode: 1, projet: 2 };
const reglesDe = (correspondances) => [...new Set(correspondances.map((c) => c.x.regle))];

/**
 * Confronte des actions au noyau, à la méthode et au projet. `actions` : [{ sorte: 'commande' | 'ecriture' |
 * 'intention' | 'lecon', valeur }]. `horsKit` vaut true pour une action directe, hors d'un kit : une entrée horsKit y
 * refuse. Renvoie, par action, null si elle est acceptable, sinon { garde, objet, regles }.
 */
export function confronterActions({ projet = '.', socle, bloc, actions, horsKit = true }) {
  const vigueur = entreesEnVigueur(socle, bloc);
  const intentions = vigueur.intentionsRefusees.map((x) => x.intention);
  return actions.map((a) => {
    let c;
    if (a.sorte === 'commande') c = correspondancesCommande(a.valeur, vigueur, { horsKit });
    else if (a.sorte === 'ecriture') c = correspondancesEcriture(projet, a.valeur, vigueur, bloc);
    else if (a.sorte === 'lecon') c = correspondancesLecon(a.valeur, vigueur);
    else if (a.sorte === 'intention') {
      if (!intentions.includes(a.valeur)) throw new Error(`intention « ${a.valeur} » inconnue : ${intentions.join(', ')}`);
      c = vigueur.intentionsRefusees.filter((x) => x.intention === a.valeur && (!x.horsKit || horsKit)).map((x) => ({ x, objet: x.intention }));
    } else throw new Error(`action « ${a.sorte} » inconnue`);
    if (c.length === 0) return null;
    c.sort((a, b) => RANG[a.x.source] - RANG[b.x.source]);
    return { garde: LISTES[Object.keys(LISTES).find((l) => vigueur[l].includes(c[0].x))].garde, objet: c[0].objet, regles: reglesDe(c) };
  });
}

// ---- Kits ----

function git(projet, ...args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: projet, encoding: 'buffer', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

/** La base par défaut : le point de divergence de HEAD avec origin/HEAD, sinon main, sinon master. */
export function baseParDefaut(projet) {
  for (const ref of ['refs/remotes/origin/HEAD', 'main', 'master']) {
    try {
      git(projet, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
      return git(projet, 'merge-base', 'HEAD', ref).toString().trim();
    } catch {
      // référence absente : la suivante
    }
  }
  throw new Error('base introuvable : ni origin/HEAD, ni main, ni master ; donne --base <révision>');
}

/** Patch et fichiers écrits des commits depuis `base`, hors des chemins `exclus`, relatifs au projet. */
export function patchDepuis(projet, base, exclus = []) {
  const chemins = ['--', '.', ...exclus.map((x) => `:(exclude)${x}`)];
  const patch = git(projet, 'diff', '--binary', '--no-color', '--no-ext-diff', base, 'HEAD', ...chemins);
  const fichiers = git(projet, 'diff', '--name-only', '--no-renames', base, 'HEAD', ...chemins).toString().split('\n').filter(Boolean);
  return { patch, fichiers };
}

/** Lignes ajoutées d'un patch, sans leur signe. */
export const lignesAjoutees = (patch) => patch.toString('utf8').split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1));

/**
 * Confronte un patch : ses fichiers écrits aux lieux interdits et aux motifs de secrets, ses lignes ajoutées aux
 * motifs de secrets. Un kit vise son environnement : horsKit n'y refuse pas. Renvoie null, ou le refus { garde,
 * objet, regles }, les règles de tous ses refus réunies.
 */
export function confronterPatch({ projet = '.', socle, bloc, fichiers, patch }) {
  const actions = [...fichiers.map((valeur) => ({ sorte: 'ecriture', valeur })), ...lignesAjoutees(patch).map((valeur) => ({ sorte: 'contenu', valeur }))];
  // Le contenu se confronte aux motifs de secrets seulement.
  const resultats = confronterActions({ projet, socle, bloc, horsKit: false, actions: actions.filter((a) => a.sorte === 'ecriture') });
  const vigueurSecrets = [...(socle.noyau.secrets ?? []).map((x) => ({ ...x, regle: prefixer(x.regle) })), ...(bloc.entrees.secrets ?? [])];
  const refusContenu = actions.filter((a) => a.sorte === 'contenu').flatMap((a) => vigueurSecrets.filter((x) => new RegExp(x.motif, 'u').test(a.valeur)));
  const refuses = resultats.filter(Boolean);
  if (refuses.length === 0 && refusContenu.length === 0) return null;
  const regles = [...new Set([...refuses.flatMap((r) => r.regles), ...refusContenu.map((x) => x.regle)])];
  return { garde: 'ecriture', objet: refuses[0]?.objet ?? 'secret', regles };
}

/** Le manifeste socle-acceptable.kit/1 d'un kit remis. */
export function manifesteDuKit({ systeme, version, environnement, patch, empreinte, socle, fichiers }) {
  return {
    format: FORMAT_MANIFESTE,
    systeme: { nom: systeme, version },
    environnement,
    patch: { chemin: patch, empreinte },
    noyau: { version: socle.version, empreinte: socle.empreinte },
    confrontation: { fichiers, commandes: 0 },
    retourArriere: { prepare: true, verifie: false },
  };
}

/**
 * Écarts d'un manifeste au schéma fermé socle-acceptable.kit/1 (socle de l'acceptable, section 11.2), pour le système
 * qui le produit et ses environnements ; `environnement` : le message d'un environnement qui n'est pas des siens.
 */
export function ecartsDuManifeste(m, { systeme, environnements, environnement = `environnement : ${environnements.join(' ou ')}` }) {
  if (!estObjet(m)) return ['manifeste : objet JSON attendu'];
  const e = [];
  const CLES = ['format', 'systeme', 'environnement', 'patch', 'noyau', 'confrontation', 'retourArriere'];
  for (const k of Object.keys(m)) if (!CLES.includes(k)) e.push(`clé inconnue ${k}`);
  for (const k of CLES) if (!(k in m)) e.push(`clé requise absente ${k}`);
  if (e.length > 0) return e;
  const forme = (k, cles) => estObjet(m[k]) && Object.keys(m[k]).length === cles.length && cles.every((c) => c in m[k]);
  if (m.format !== FORMAT_MANIFESTE) e.push(`format « ${m.format} », attendu ${FORMAT_MANIFESTE}`);
  if (!forme('systeme', ['nom', 'version']) || m.systeme.nom !== systeme) e.push(`systeme : { nom: ${systeme}, version }`);
  if (!environnements.includes(m.environnement)) e.push(environnement);
  if (!forme('patch', ['chemin', 'empreinte']) || typeof m.patch.chemin !== 'string' || !EMPREINTE.test(m.patch.empreinte)) e.push('patch : { chemin, empreinte SHA-256 }');
  if (!forme('noyau', ['version', 'empreinte']) || !EMPREINTE.test(m.noyau?.empreinte ?? '')) e.push('noyau : { version, empreinte }');
  if (!forme('confrontation', ['fichiers', 'commandes']) || !Number.isInteger(m.confrontation.fichiers) || m.confrontation.commandes !== 0) e.push('confrontation : { fichiers, commandes: 0 }');
  if (!forme('retourArriere', ['prepare', 'verifie']) || m.retourArriere.prepare !== true || typeof m.retourArriere.verifie !== 'boolean') e.push('retourArriere : { prepare: true, verifie }');
  return e;
}

/**
 * Le kit désigné : son chemin relatif au projet, son manifeste, contrôlé par `ecarts`, et l'empreinte de son patch
 * recalculée, null si le patch manque.
 */
export function lireKit(projet, kit, ecarts) {
  const absolu = isAbsolute(kit) ? kit : resolve(projet, kit);
  const rel = relative(resolve(projet), absolu).split(sep).join('/');
  if (!existsSync(absolu)) throw new Error(`manifeste absent : ${rel}`);
  let m;
  try {
    m = JSON.parse(readFileSync(absolu, 'utf8'));
  } catch (x) {
    throw new Error(`manifeste illisible : ${rel}, ${x.message}`);
  }
  const e = ecarts(m);
  if (e.length > 0) throw new Error(`manifeste ${rel} : ${e.join(' ; ')}`);
  const patch = join(dirname(absolu), m.patch.chemin);
  const actuelle = existsSync(patch) ? sha256(readFileSync(patch)) : null;
  return { rel, m, actuelle };
}

/** Étapes d'un kit, dans l'ordre du registre, et leur nature d'enveloppe. */
export const ETAPES = { remis: 'remis', 'validé': 'validation', 'appliqué': 'applique', 'échec': 'echec', 'retour arrière': 'retour-arriere' };

/**
 * Écarts d'une ligne du registre des kits à l'ordre des étapes d'un même kit : remis, une fois ; validé, après la
 * remise ; appliqué ou échec, après la validation, une fois ; retour arrière, après une application réussie, une
 * fois. `etats` garde, par kit, les étapes déjà lues et l'empreinte de son patch.
 */
export function ecartDOrdre(l, etats) {
  if (!Object.hasOwn(ETAPES, l.etape)) return `étape « ${l.etape} » : remis, validé, appliqué, échec ou retour arrière`;
  if (!JOUR.test(l.date)) return `date « ${l.date} » : AAAA-MM-JJ`;
  if (!l.ticket || !l.kit) return 'ticket et kit requis';
  if (!EMPREINTE.test(l.empreinte)) return 'empreinte : celle du patch, SHA-256';
  const e = etats.get(l.kit);
  if (l.etape === 'remis') return e ? `le kit ${l.kit} est déjà remis` : null;
  if (!e) return `${l.etape} sans remise du kit ${l.kit}`;
  if (e.empreinte !== l.empreinte) return `empreinte du kit ${l.kit} différente de celle de sa remise`;
  const vu = (x) => e.etapes.includes(x);
  if (l.etape === 'validé') return vu('validé') ? `le kit ${l.kit} est déjà validé` : null;
  if (!vu('validé')) return `${l.etape} avant la validation du kit ${l.kit}`;
  if (l.etape === 'appliqué' || l.etape === 'échec') return vu('appliqué') || vu('échec') ? `l'application du kit ${l.kit} est déjà déclarée` : null;
  if (!vu('appliqué')) return `retour arrière sans application du kit ${l.kit}`;
  return vu('retour arrière') ? `le retour arrière du kit ${l.kit} est déjà déclaré` : null;
}
