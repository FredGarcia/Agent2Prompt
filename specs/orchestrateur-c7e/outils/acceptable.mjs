#!/usr/bin/env node
// Garde de l'acceptable de l'orchestrateur C7E (orchestrateur-c7e, D13, depuis 3.11.0 ; socle-acceptable 1.2.0).
//
// Le noyau commun de l'acceptable, inclus dans le skill, s'applique avant chaque action à effet extérieur d'un
// ticket, avec les entrées de la méthode et celles du projet, que la section 8 du fichier d'invariants épingle et
// complète (bloc orchestrateur.acceptable/1). L'IA appelle cet outil par sa consigne (module acceptable) :
//   verifier    au début de chaque session : le noyau inclus, à la version et à l'empreinte épinglées, le bloc du
//               projet fermé et bien formé ; un écart arrête la session ;
//   confronter  avant une action : une commande, une écriture, une intention nommée ou une leçon ; un refus cite ses
//               règles, celles du noyau en tête, et écrit sa ligne au registre des écarts, décision « refus » ;
//   repondre    lancée par le développeur, jamais par l'IA : dérogation, sur des entrées du projet déclarées
//               dérogeables seulement, ou faux refus, par une ligne de plus qui cite le refus.
//
// Usage :
//   node <skill>/outils/acceptable.mjs verifier [--projet <dossier>]
//   node <skill>/outils/acceptable.mjs confronter [--projet <dossier>] --ticket <clé> [--commande "<ligne>"]...
//        [--ecriture <chemin>]... [--intention <nom>]... [--lecon "<texte>"]...
//   node <skill>/outils/acceptable.mjs repondre [--projet <dossier>] --ligne <n> (--deroger | --faux-refus)
//        --nom <nom> --motif "<motif>"
// <dossier> : la racine du projet, par défaut le dossier courant. Codes de sortie : 0 ; 1 pour un refus, un
// acceptable non conforme ou une réponse refusée ; 2 pour un usage incorrect. Node 20 ou plus récent, modules
// natifs uniquement.

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ECARTS, REGLE_DU_DEPOT, estRefus, lignesDesEcarts, reponseA } from './observation.mjs';

export const INVARIANTS = 'docs/c7e/meso-contrats.md';
export const SCHEMA_PROJET = 'orchestrateur.acceptable/1';
export const SCHEMA_NOYAU = 'socle-acceptable.noyau/1';
export const SOCLE = 'socle-acceptable';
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
const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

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

/** Une règle du dépôt, préfixée ou non, n'est jamais la règle d'une entrée du projet. */
const regleDuDepot = (regle) => REGLE_DU_DEPOT.test(regle);
/** Règle d'une entrée du noyau, préfixée par le socle : `socle-acceptable:SA2.INV-1`. */
const prefixer = (regle) => (regle.includes(':') ? regle : `${SOCLE}:${regle}`);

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

// ---- Registre des écarts ----

const cellule = (x) => String(x).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
export const aujourdhui = () => new Date().toISOString().slice(0, 10);

/** Ajoute des lignes à la fin du tableau du registre des écarts ; une erreur si le registre ou son tableau manque. */
export function ajouterAuRegistre(projet, lignes, registre = ECARTS) {
  const chemin = join(projet, registre);
  if (!existsSync(chemin)) throw new Error(`registre absent : ${registre} ; il se crée à l'installation`);
  const texte = readFileSync(chemin, 'utf8').split('\n');
  const iEntete = texte.findIndex((l) => /^\s*\|\s*Date\s*\|\s*Ticket\s*\|/.test(l));
  if (iEntete === -1) throw new Error(`${registre} : tableau introuvable, sa ligne d'en-tête commence par « | Date | Ticket | »`);
  let fin = iEntete + 1;
  while (fin < texte.length && texte[fin].trim().startsWith('|')) fin++;
  texte.splice(fin, 0, ...lignes);
  writeFileSync(chemin, texte.join('\n'));
}

/** Ligne d'un refus au registre des écarts (socle d'observation, section 6.4). */
export const ligneDeRefus = ({ date, ticket, refus }) => `| ${date} | ${cellule(ticket)} | ${cellule(refus.regles.join(', '))} | refus ${refus.garde} : ${cellule(refus.objet)} | refus |`;

/**
 * Confronte et inscrit : vérifie d'abord l'acceptable du projet ; chaque refus écrit sa ligne au registre des écarts.
 * Renvoie { ecarts, resultats } : ecarts non vide si l'acceptable n'est pas conforme, et rien n'est confronté.
 */
export function confronter({ projet = '.', ticket, actions, date = aujourdhui(), invariants = INVARIANTS }) {
  const v = verifier({ projet, invariants });
  if (v.ecarts.length > 0) return { ecarts: v.ecarts, resultats: [] };
  if (typeof ticket !== 'string' || ticket.trim() === '') throw new Error('ticket requis : la clé du ticket, pour le registre des écarts');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const resultats = confronterActions({ projet, socle: v.socle, bloc: v.bloc, actions });
  const lignes = resultats.filter(Boolean).map((refus) => ligneDeRefus({ date, ticket, refus }));
  if (lignes.length > 0) ajouterAuRegistre(projet, lignes);
  return { ecarts: [], resultats };
}

// ---- Réponses à un refus ----

/**
 * La réponse d'un humain au refus de la ligne `ligne` : `deroger` ou `faux-refus`, avec son nom et son motif. Une
 * dérogation n'est admise que si le refus ne cite aucune règle du dépôt et que chaque règle qu'il cite n'appartient
 * qu'à des entrées du projet déclarées dérogeables : sinon NON_DEROGEABLE, et rien n'est écrit. Un refus a au plus une
 * réponse. Renvoie { erreur } ou { ligne }.
 */
export function repondre({ projet = '.', ligne, decision, nom, motif, date = aujourdhui(), invariants = INVARIANTS }) {
  if (!['deroger', 'faux-refus'].includes(decision)) throw new Error('décision : deroger ou faux-refus');
  if (typeof nom !== 'string' || nom.trim() === '' || typeof motif !== 'string' || motif.trim() === '') throw new Error('nom et motif requis');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const chemin = join(projet, ECARTS);
  const lignes = lignesDesEcarts(existsSync(chemin) ? readFileSync(chemin, 'utf8') : null);
  const refus = lignes.find((l) => l.n === ligne);
  if (!refus || !estRefus(refus)) return { erreur: `la ligne ${ligne} du registre des écarts n'est pas un refus` };
  if (lignes.some((l) => reponseA(l) === ligne)) return { erreur: `le refus de la ligne ${ligne} a déjà sa réponse` };
  if (decision === 'deroger') {
    const v = verifier({ projet, invariants });
    if (v.ecarts.length > 0) return { erreur: `acceptable non conforme : ${v.ecarts[0]}` };
    const regles = refus.invariant.split(',').map((r) => r.replace(/\\\|/g, '|').trim()).filter(Boolean);
    const duProjet = Object.values(v.bloc.entrees).flat();
    const derogeable = (r) => {
      const entrees = duProjet.filter((x) => x.regle === r);
      return entrees.length > 0 && entrees.every((x) => x.derogeable === true);
    };
    if (regles.length === 0 || regles.some(regleDuDepot) || !regles.every(derogeable)) {
      return { erreur: `NON_DEROGEABLE : le refus de la ligne ${ligne} cite ${regles.join(', ')} ; seules des entrées du projet déclarées dérogeables se dérogent, aucune règle du noyau ni de la méthode ; le faux refus reste possible` };
    }
  }
  const quoi = decision === 'deroger' ? `dérogation validée par ${cellule(nom)} : ${cellule(motif)}` : `faux refus déclaré par ${cellule(nom)} : ${cellule(motif)}`;
  const texte = `| ${date} | ${cellule(refus.ticket)} | ${cellule(refus.invariant)} | réponse au refus de la ligne ${ligne} | ${quoi} |`;
  ajouterAuRegistre(projet, [texte]);
  return { ligne: texte };
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node acceptable.mjs verifier [--projet <dossier>]',
  '  node acceptable.mjs confronter [--projet <dossier>] --ticket <clé> [--commande "<ligne>"]... [--ecriture <chemin>]... [--intention <nom>]... [--lecon "<texte>"]...',
  '  node acceptable.mjs repondre [--projet <dossier>] --ligne <n> (--deroger | --faux-refus) --nom <nom> --motif "<motif>"',
].join('\n');

const SORTES = { '--commande': 'commande', '--ecriture': 'ecriture', '--intention': 'intention', '--lecon': 'lecon' };

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const o = { actions: [] };
  for (let k = 0; k < reste.length; k++) {
    const a = reste[k];
    const valeur = reste[k + 1];
    if (a === '--deroger' || a === '--faux-refus') o.decision = a === '--deroger' ? 'deroger' : 'faux-refus';
    else if (valeur === undefined) return (erreur(USAGE), 2);
    else if (a === '--projet') o.projet = reste[++k];
    else if (a === '--ticket') o.ticket = reste[++k];
    else if (a === '--ligne' && /^\d+$/.test(valeur)) o.ligne = Number(reste[++k]);
    else if (a === '--nom') o.nom = reste[++k];
    else if (a === '--motif') o.motif = reste[++k];
    else if (Object.hasOwn(SORTES, a)) o.actions.push({ sorte: SORTES[a], valeur: reste[++k] });
    else return (erreur(USAGE), 2);
  }
  const projet = o.projet ?? '.';
  try {
    if (commande === 'verifier') {
      const v = verifier({ projet });
      if (v.ecarts.length > 0) {
        for (const e of v.ecarts) erreur(`acceptable non conforme : ${e}`);
        return 1;
      }
      const n = Object.values(v.bloc.entrees).flat().length;
      sortie(`acceptable conforme : ${SOCLE} ${v.socle.version}, noyau ${v.socle.empreinte.slice(0, 12)}…, ${n} entrée${n > 1 ? 's' : ''} du projet`);
      return 0;
    }
    if (commande === 'confronter' && o.actions.length > 0 && o.ticket) {
      const r = confronter({ projet, ticket: o.ticket, actions: o.actions });
      if (r.ecarts.length > 0) {
        for (const e of r.ecarts) erreur(`acceptable non conforme : ${e}`);
        return 1;
      }
      r.resultats.forEach((x, i) => {
        const a = o.actions[i];
        if (x === null) sortie(`acceptable : ${a.sorte} ${a.valeur}`);
        else erreur(`REFUS  ${a.sorte} ${a.valeur} : refus ${x.garde} : ${x.objet} — ${x.regles.join(', ')} ; ligne écrite au registre des écarts`);
      });
      return r.resultats.some(Boolean) ? 1 : 0;
    }
    if (commande === 'repondre' && o.ligne && o.decision && o.nom && o.motif) {
      const r = repondre({ projet, ligne: o.ligne, decision: o.decision, nom: o.nom, motif: o.motif });
      if (r.erreur) {
        erreur(r.erreur);
        return 1;
      }
      sortie(`réponse écrite au registre des écarts : ${r.ligne}`);
      return 0;
    }
  } catch (x) {
    erreur(x.message);
    return 2;
  }
  erreur(USAGE);
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
