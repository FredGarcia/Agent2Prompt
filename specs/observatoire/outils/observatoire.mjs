#!/usr/bin/env node
// Observatoire de l'écosystème Agent2Prompt (observatoire 1.14.0) : le premier couplage du troisième ordre,
// entre systèmes (EVOLUTION.md, section 10.3), et la boucle du troisième, avec les valeurs. Il se lance depuis le
// clone du dépôt, sur le poste.
//
// Il relève, vérifiés selon le socle d'observation, les journaux d'enveloppes des projets inscrits, un par
// système qui exporte, dans un magasin local, gardé dans le répertoire Git commun du clone,
// <git-common-dir>/agent2prompt/observatoire/ : jamais versionné, publié ni exporté. Il les confronte entre
// instances, entre systèmes par les invariants du dépôt que citent leurs écarts, confronte par règle les refus
// du binôme, leurs dérogations et leurs faux refus, compte ses kits, par système, environnement et instance, et
// ses décisions aux points de validation, avec leurs délais, signaux du deuxième couplage qui proposent au-delà
// de leur seuil, et les révisions de sa constitution, par sens et par avis de leur examen ; il observe l'état
// de l'écosystème, écrit des propositions
// minimisées dans observatoire/propositions/, que le développeur apporte au dépôt par une pull request, et suit
// l'effet de celles que la ratification a fait entrer dans une version. Il contrôle les examens indépendants,
// dans observatoire/examens/, qu'écrivent des observateurs sur un autre modèle : une proposition ne se ratifie
// qu'avec le sien. Il lit enfin la gouvernance du dépôt lui-même, dans son historique Git et son CHANGELOG :
// délais de ratification et de consignation, reprises des pull requests, points hors plan ratifiés (D13), et ses
// refus de la CI dans l'export versionné, observatoire/ci/controles.json, qu'il traduit d'un relevé de la forge fait
// hors de lui, par releve-ci.mjs ; il recalcule les comptes que chaque plan cite au CHANGELOG, au commit qu'il a lu, et contrôle le contrat d'évolution,
// EVOLUTION.md, forme propre du dépôt, contre sa version archivée précédente, que tools/verifier.mjs applique,
// comme le plafond des pull requests de jalon, points hors plan et lignes relisibles, contre la base de chacune, et la
// certification des correctifs de références, qui ne changent que des versions déclarées et des empreintes. Il
// propose et n'applique jamais : il ne modifie aucune spécification, n'écrit aucun examen, ne commite ni ne
// publie. Il ne lit des instances que leurs enveloppes : jamais leur sel ; l'export du binôme, qui agit à la
// source, est un outil à part, export-binome.mjs.
//
// Usage, depuis le clone :
//   node specs/observatoire/outils/observatoire.mjs inscrire --projet <dossier> [--essai]
//   node specs/observatoire/outils/observatoire.mjs relever
//   node specs/observatoire/outils/observatoire.mjs etat [--json | --ligne [--date AAAA-MM-JJ]]
//   node specs/observatoire/outils/observatoire.mjs confronter [--json]
//   node specs/observatoire/outils/observatoire.mjs proposer [--date AAAA-MM-JJ]
//   node specs/observatoire/outils/observatoire.mjs suivre [--json]
//   node specs/observatoire/outils/observatoire.mjs depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne] [--direct]
//   node specs/observatoire/outils/observatoire.mjs ci importer <relevé> [--ajout] [--sortie <fichier>]
//   node specs/observatoire/outils/observatoire.mjs verifier
// etat, confronter, proposer et suivre relèvent d'abord les projets inscrits ; depot ne lit que l'historique Git,
// le CHANGELOG et l'export des contrôles de la CI du clone ; ci importer ne lit que le relevé qu'on lui donne et
// n'écrit que l'export. Cet outil ne se connecte pas au réseau : au degré 2 de la règle « Local », seul
// releve-ci.mjs le fait, que depot --direct lance dans un processus à part, pour l'état présent de la forge. Codes de sortie : 0 ; 1 pour un refus, un journal altéré ou un magasin altéré ; 2
// pour un usage incorrect. Node 20 ou plus récent, modules natifs uniquement.

import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
// La garde du dépôt de tickets est celle de l'orchestrateur : l'observatoire se lance toujours depuis le clone (D15).
import { verifierDepotDeTickets } from '../../orchestrateur-c7e/outils/depots.mjs';

export const SCHEMA = 'socle-observation.enveloppe/1';
export const FORMAT_PROJETS = 'observatoire.projets/1';
export const FORMAT_PROPOSITION = 'observatoire.proposition/1';
// Journaux d'enveloppes d'un projet, un par système qui exporte : le générateur de skills de ticket, l'orchestrateur C7E,
// et Agent2Dev et Agent2Test, dont l'outil d'export du binôme écrit les journaux.
export const JOURNAUX = ['docs/c7e/observations.jsonl', 'docs/c7e/observations-orchestrateur-c7e.jsonl', 'docs/c7e/observations-agent2dev.jsonl', 'docs/c7e/observations-agent2test.jsonl'];
export const PROPOSITIONS = 'observatoire/propositions';
export const EXAMENS = 'observatoire/examens';
export const FORMAT_EXAMEN = 'observatoire.examen/1';
export const MAGASIN = 'agent2prompt/observatoire'; // sous le répertoire Git commun du clone
export const SEUIL_INSTANCES = 2; // une récurrence : au moins deux instances distinctes
export const SEUIL_ENVELOPPES = 20; // un effet : au moins vingt enveloppes du système de part et d'autre de la version
export const SEUIL_DECISIONS = 20; // un signal : au moins vingt décisions qu'il retient, dans l'instance, et de part et d'autre de la version pour son effet
// Motifs que les correspondances donnent faute de motif propre, et verdicts qui ne signalent rien : ni l'un
// ni l'autre ne fait une récurrence.
export const MOTIFS_GENERIQUES = ['conforme', 'ecart', 'correction', 'choix', 'proposition', 'ratifie', 'non-ratifie', 'fondee', 'infondee', 'veille', 'bilan', 'ecart-invariant-projet'];
const NATURES_NEUTRES = ['conforme', 'fondee', 'infondee', 'bilan'];
const TYPES_ECART = ['ecart', 'derogation']; // ce qui cite un invariant du dépôt dans la confrontation entre systèmes, hors réponse à un refus
const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');

// ---- Schéma fermé de l'enveloppe (socle, section 3), pour tout système qui exporte ----

export const CHAMPS_ENVELOPPE = ['schema', 'numero', 'date', 'systeme', 'instance', 'ordre', 'niveau', 'type', 'motif', 'sujet', 'source', 'precedent', 'nature', 'profondeur', 'cible', 'invariant', 'ancre', 'preuve', 'decision', 'mesure'];
export const REQUIS_ENVELOPPE = CHAMPS_ENVELOPPE.slice(0, CHAMPS_ENVELOPPE.indexOf('precedent') + 1);
const CHAMPS = CHAMPS_ENVELOPPE;
const REQUIS = REQUIS_ENVELOPPE;
const OBJETS = {
  systeme: { cles: ['nom', 'version'], requis: ['nom', 'version'] },
  source: { cles: ['format', 'journal', 'numero'], requis: ['format', 'numero'] },
  ancre: { cles: ['nature', 'ref'], requis: ['nature', 'ref'] },
  preuve: { cles: ['nature', 'ref'], requis: ['nature', 'ref'] },
  decision: { cles: ['valeur', 'vise'], requis: ['valeur', 'vise'] },
  mesure: { cles: ['nom', 'valeur'], requis: ['nom', 'valeur'] },
};
const LISTES = {
  ordre: ['OC1', 'OC2', 'OC3'],
  niveau: ['N1', 'N2', 'N3', 'humain'],
  type: ['observation', 'proposition', 'decision', 'refus', 'derogation', 'ecart'],
  profondeur: ['macro', 'meso-contrats', 'meso-composants', 'micro'],
  cible: ['instance', 'specification'],
  ancre: ['noeud', 'critere', 'ca', 'scenario', 'fichier', 'commit', 'contrat', 'option', 'ticket', 'concept', 'kit', 'constitution', 'campagne'],
  preuve: ['test', 'commande', 'commit', 'fichier', 'enregistrements', 'rapport', 'champ', 'arbre'],
  decision: ['retenue', 'refusee', 'amendee'],
};
const SUJETS = ['developpeur', 'referent', 'testeur', 'evaluateur', 'observateur-N2', 'observateur-N3', 'observateur-externe'];
const PREUVES_NUMEROS = ['enregistrements', 'champ'];
// Niveaux admis avec chaque ordre (socle, section 3.2) : aucun système n'émet OC3, réservé à l'écosystème.
const NIVEAUX_DE = { OC1: ['N1', 'humain'], OC2: ['N2', 'N3', 'humain'], OC3: [] };

const MOTIF = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const EMPREINTE = /^[0-9a-f]{64}$/;
const NUMEROS = /^[1-9]\d*(?:,[1-9]\d*)*$/;
const INVARIANT = /^[a-z][a-z0-9-]*:(?:D|SC|SO|SA)\d+\.INV-\d+$/;
const AGENT = /^agent:[a-z][a-z0-9-]*$/;
const NOM = /^[a-z][a-z0-9-]*$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const FORMAT_SOURCE = /^[a-z0-9][a-z0-9.-]*\/\d+$/;
// Référence tronquée d'une enveloppe : son instance, le système qui l'exporte quand une proposition en réunit
// plusieurs, son numéro dans le journal de ce système.
const REFERENCE = /^[0-9a-f]{8}:[1-9]\d*$/;
const REFERENCE_SYSTEME = /^[0-9a-f]{8}:[a-z][a-z0-9-]*:[1-9]\d*$/;
const ID_CONCEPT = /^C_[A-Z0-9]+(?:_[A-Z0-9]+)*_\d{3}$/; // concept du registre de départ de l'orchestrateur
const DEFINITION = /\*\*((?:D|SC|SO|SA)\d+\.INV-\d+)\*\*/g;

const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const chaine = (v, motif) => typeof v === 'string' && motif.test(v);
const entier = (v) => Number.isInteger(v) && v >= 1;
const choisir = (o, cles) => Object.fromEntries(cles.filter((k) => o[k] !== undefined).map((k) => [k, o[k]]));
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const lignesDe = (chemin) => (existsSync(chemin) ? lire(chemin).split('\n').filter((l) => l !== '') : []);
const lireJson = (chemin) => {
  if (!existsSync(chemin)) return null;
  try {
    return JSON.parse(lire(chemin));
  } catch {
    return { illisible: true };
  }
};
const parCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
/** Un compte et son nom accordé, quand le pluriel n'est pas un « s » au bout. */
const accord = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
const teteDe = (journal) => journal.replace(/\.jsonl$/, '.tete');
const court = (instance) => instance.slice(0, 8);
export const sha256 = (texte) => createHash('sha256').update(texte, 'utf8').digest('hex');

/** Comparaison de deux versions x.y.z. */
export function comparerVersions(a, b) {
  const [x, y] = [a, b].map((v) => v.split('.').map(Number));
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  return 0;
}

/** Forme canonique d'une enveloppe : les champs dans l'ordre du socle, ceux des objets imbriqués aussi. */
export function canonique(x) {
  const o = {};
  for (const k of CHAMPS) {
    if (x[k] === undefined) continue;
    o[k] = OBJETS[k] && estObjet(x[k]) ? choisir(x[k], OBJETS[k].cles) : x[k];
  }
  return o;
}

/**
 * Écarts d'une enveloppe au socle : schéma fermé et listes (SO1.INV-1), ordres et niveaux (SO1.INV-2),
 * minimisation (SO3.INV-1, SO3.INV-2). La règle vaut pour tout système qui exporte : un format source, une
 * nature, se reconnaissent à leur forme ; une référence est une empreinte, des numéros, ou l'identifiant
 * d'un concept, C_<DOMAINE>_<NNN>, seul défini par une spécification du dépôt.
 */
export function controlerEnveloppe(x) {
  if (!estObjet(x)) return ['objet JSON attendu'];
  const err = [];
  for (const k of Object.keys(x)) if (!CHAMPS.includes(k)) err.push(`champ inconnu ${k}`);
  for (const k of REQUIS) if (!(k in x)) err.push(`champ requis absent ${k}`);
  for (const [k, { cles, requis }] of Object.entries(OBJETS)) {
    if (x[k] === undefined) continue;
    if (!estObjet(x[k])) {
      err.push(`${k} : objet attendu`);
      continue;
    }
    for (const c of Object.keys(x[k])) if (!cles.includes(c)) err.push(`champ inconnu ${k}.${c}`);
    for (const c of requis) if (!(c in x[k])) err.push(`champ requis absent ${k}.${c}`);
  }
  if (err.length > 0) return err;

  const dansLaListe = (nom, v, liste) => {
    if (!liste.includes(v)) err.push(`${nom} « ${v} » hors de la liste : ${liste.join(', ')}`);
  };
  if (x.schema !== SCHEMA) err.push(`schema « ${x.schema} », attendu ${SCHEMA}`);
  if (!entier(x.numero)) err.push(`numero ${JSON.stringify(x.numero)} : un entier, à partir de 1`);
  if (!chaine(x.date, DATE)) err.push(`date ${JSON.stringify(x.date)} : AAAA-MM-JJTHH:MM:SSZ, en UTC`);
  if (!chaine(x.systeme.nom, NOM)) err.push(`systeme.nom « ${x.systeme.nom} » : le nom d'une spécification`);
  if (!chaine(x.systeme.version, VERSION)) err.push(`systeme.version « ${x.systeme.version} » : une version x.y.z`);
  if (!chaine(x.instance, EMPREINTE)) err.push('instance : l\'empreinte SHA-256 du sel de l\'instance');
  for (const k of ['ordre', 'niveau', 'type']) dansLaListe(k, x[k], LISTES[k]);
  if (!chaine(x.motif, MOTIF)) err.push(`motif « ${x.motif} » : minuscules et tirets`);
  if (!SUJETS.includes(x.sujet) && !chaine(x.sujet, AGENT)) err.push(`sujet « ${x.sujet} » : un rôle, ${SUJETS.join(', ')} ou agent:<spécification>`);
  if (!chaine(x.source.format, FORMAT_SOURCE)) err.push(`source.format « ${x.source.format} » : le nom d'un format, suivi de sa version`);
  if (x.source.journal !== undefined && !chaine(x.source.journal, EMPREINTE)) err.push('source.journal : une empreinte salée');
  if (!entier(x.source.numero)) err.push(`source.numero ${JSON.stringify(x.source.numero)} : un entier, à partir de 1`);
  if (x.precedent !== null && !chaine(x.precedent, EMPREINTE)) err.push('precedent : une empreinte SHA-256, ou null pour la première ligne');
  if (x.nature !== undefined && !chaine(x.nature, MOTIF)) err.push(`nature « ${x.nature} » : une valeur de la liste du format source`);
  for (const k of ['profondeur', 'cible']) if (x[k] !== undefined) dansLaListe(k, x[k], LISTES[k]);
  if (x.invariant !== undefined && !chaine(x.invariant, INVARIANT)) err.push(`invariant « ${x.invariant} » : l'identifiant d'un invariant du dépôt, préfixé par sa spécification`);
  if (x.ancre !== undefined) {
    dansLaListe('ancre.nature', x.ancre.nature, LISTES.ancre);
    if (!chaine(x.ancre.ref, EMPREINTE) && !(x.ancre.nature === 'concept' && chaine(x.ancre.ref, ID_CONCEPT))) err.push('ancre.ref : une empreinte salée, ou l\'identifiant d\'un concept, C_<DOMAINE>_<NNN>');
  }
  if (x.preuve !== undefined) {
    dansLaListe('preuve.nature', x.preuve.nature, LISTES.preuve);
    if (!chaine(x.preuve.ref, EMPREINTE) && !(PREUVES_NUMEROS.includes(x.preuve.nature) && chaine(x.preuve.ref, NUMEROS))) {
      err.push('preuve.ref : une empreinte salée, ou des numéros d\'enregistrements séparés par des virgules');
    }
  }
  if (x.decision !== undefined) {
    dansLaListe('decision.valeur', x.decision.valeur, LISTES.decision);
    if (!entier(x.decision.vise) || (entier(x.numero) && x.decision.vise >= x.numero)) err.push('decision.vise : le numéro d\'une enveloppe antérieure');
  }
  if (x.mesure !== undefined) {
    if (!chaine(x.mesure.nom, MOTIF)) err.push(`mesure.nom « ${x.mesure.nom} » : le nom que définit une correspondance, en minuscules et tirets`);
    if (!Number.isInteger(x.mesure.valeur) || x.mesure.valeur < 0) err.push(`mesure.valeur ${JSON.stringify(x.mesure.valeur)} : un entier positif ou nul`);
  }
  if (LISTES.ordre.includes(x.ordre) && LISTES.niveau.includes(x.niveau) && !NIVEAUX_DE[x.ordre].includes(x.niveau)) {
    err.push(`niveau ${x.niveau} avec l'ordre ${x.ordre} : N1 va avec OC1, N2 et N3 avec OC2, humain avec OC1 ou OC2, et aucun système n'émet OC3`);
  }
  return err;
}

/**
 * Écarts d'un journal d'enveloppes au socle (SO1, SO2) : lignes lisibles, canoniques et au schéma fermé,
 * numéros consécutifs, dates dans l'ordre, chaîne d'empreintes, une seule instance, tête qui désigne la
 * dernière ligne.
 */
export function verifierJournal(lignes, tete) {
  const erreurs = [];
  const enveloppes = lignes.map((l) => {
    try {
      const x = JSON.parse(l);
      return estObjet(x) ? x : null;
    } catch {
      return null;
    }
  });
  lignes.forEach((ligne, i) => {
    const x = enveloppes[i];
    const nom = `ligne ${i + 1}`;
    if (!x) {
      erreurs.push(`${nom} : JSON illisible`);
      return;
    }
    erreurs.push(...controlerEnveloppe(x).map((e) => `${nom} : ${e}`));
    if (JSON.stringify(canonique(x)) !== ligne) erreurs.push(`${nom} : ligne non canonique, écrite hors de l'export`);
    if (x.numero !== i + 1) erreurs.push(`${nom} : numéro ${x.numero}, attendu ${i + 1} : ligne insérée ou supprimée`);
    if (x.precedent !== (i === 0 ? null : sha256(lignes[i - 1]))) erreurs.push(`${nom} : empreinte du précédent fausse, la ligne ${i} a été réécrite, insérée ou supprimée`);
    const avant = enveloppes[i - 1];
    if (avant && String(x.date) < String(avant.date)) erreurs.push(`${nom} : date ${x.date} antérieure à celle de la ligne ${i}`);
    if (enveloppes[0] && x.instance !== enveloppes[0].instance) erreurs.push(`${nom} : instance différente de celle de la ligne 1`);
  });
  if (lignes.length > 0) {
    if (!tete) erreurs.push('tête absente');
    else if (tete.illisible) erreurs.push('tête illisible');
    else if (tete.schema !== SCHEMA || tete.numero !== lignes.length) erreurs.push(`la tête annonce la ligne ${tete.numero}, le journal s'arrête à la ligne ${lignes.length} : lignes supprimées ou ajoutées hors de l'export`);
    else if (tete.empreinte !== sha256(lignes.at(-1))) erreurs.push(`la dernière ligne, n° ${lignes.length}, a été réécrite`);
  } else if (tete) erreurs.push('tête présente pour un journal vide');
  return { erreurs: [...new Set(erreurs)], enveloppes };
}

// ---- Dépôt : systèmes et versions connus ----

/** Spécifications du dépôt : nom → version courante et versions publiées, archives comprises. */
export function systemesConnus(depot = RACINE) {
  const connus = new Map();
  const specs = join(depot, 'specs');
  if (!existsSync(specs)) return connus;
  for (const d of readdirSync(specs, { withFileTypes: true })) {
    const manifeste = lireJson(join(specs, d.name, 'manifest.json'));
    if (!d.isDirectory() || !manifeste || manifeste.illisible || !chaine(manifeste.version, VERSION)) continue;
    const versions = new Set([manifeste.version, ...(manifeste.previousVersions ?? []).map((p) => p.version)]);
    connus.set(manifeste.name ?? d.name, { courante: manifeste.version, versions });
  }
  return connus;
}

/** Invariants que définissent les spécifications du dépôt, préfixés par leur nom : `java:D4.INV-1`. */
export function invariantsDuDepot(depot = RACINE) {
  const ids = new Set();
  const specs = join(depot, 'specs');
  if (!existsSync(specs)) return ids;
  for (const d of readdirSync(specs, { withFileTypes: true })) {
    const entree = join(specs, d.name, 'SKILL.md');
    if (!d.isDirectory() || !existsSync(entree)) continue;
    for (const [, id] of lire(entree).matchAll(DEFINITION)) ids.add(`${d.name}:${id}`);
  }
  return ids;
}

// ---- Magasin local ----

/** Répertoire Git commun d'un dossier, partagé par ses worktrees ; null hors d'un dépôt Git. */
export function repertoireGitCommun(dossier) {
  const git = (...args) => {
    try {
      return execFileSync('git', args, { cwd: dossier, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch {
      return null;
    }
  };
  const absolu = git('rev-parse', '--path-format=absolute', '--git-common-dir');
  if (absolu && !absolu.includes('\n') && isAbsolute(absolu) && existsSync(absolu)) return absolu;
  const relatif = git('rev-parse', '--git-common-dir'); // Git antérieur à 2.31
  if (!relatif || relatif.includes('\n')) return null;
  const chemin = resolve(dossier, relatif);
  return existsSync(chemin) ? chemin : null;
}

/** Magasin de l'observatoire : sous le répertoire Git commun du clone d'Agent2Prompt, hors de tout arbre de travail. */
export function magasinParDefaut(depot = RACINE) {
  const commun = repertoireGitCommun(depot);
  return commun ? join(commun, MAGASIN) : null;
}

const SANS_MAGASIN = 'le clone d\'Agent2Prompt n\'est pas un dépôt Git : le magasin de l\'observatoire se garde dans son répertoire Git commun';

function lireProjets(magasin) {
  if (!magasin) return { erreur: SANS_MAGASIN, projets: [] };
  const lu = lireJson(join(magasin, 'projets.json'));
  if (lu === null) return { projets: [] };
  if (lu.illisible || lu.format !== FORMAT_PROJETS || !Array.isArray(lu.projets)) return { erreur: `projets.json du magasin illisible : format ${FORMAT_PROJETS} attendu`, projets: [] };
  return { projets: lu.projets };
}

function ecrireProjets(magasin, projets) {
  mkdirSync(magasin, { recursive: true });
  const tries = [...projets].sort((a, b) => parCodePoint(a.chemin, b.chemin));
  writeFileSync(join(magasin, 'projets.json'), `${JSON.stringify({ format: FORMAT_PROJETS, projets: tries }, null, 2)}\n`);
}

const miroirDe = (magasin, instance, journal) => join(magasin, 'instances', instance, basename(journal));

/** Journaux d'enveloppes d'un projet, lus et vérifiés. */
function lireJournauxDuProjet(projet) {
  return JOURNAUX.map((journal) => {
    const lignes = lignesDe(join(projet, journal));
    const { erreurs, enveloppes } = verifierJournal(lignes, lireJson(join(projet, teteDe(journal))));
    return { journal, lignes, enveloppes, erreurs };
  });
}

/** Écarts du magasin : registre des projets, et chaque miroir vérifié comme un journal (D1.INV-2). */
export function verifierMagasin(magasin) {
  if (!magasin) return [SANS_MAGASIN];
  const erreurs = [];
  const { erreur, projets } = lireProjets(magasin);
  if (erreur) erreurs.push(erreur);
  for (const p of projets) {
    if (!estObjet(p) || typeof p.chemin !== 'string' || !isAbsolute(p.chemin) || !chaine(p.instance, EMPREINTE)) erreurs.push(`projets.json : inscription mal formée ${JSON.stringify(p)}`);
  }
  const instances = join(magasin, 'instances');
  if (existsSync(instances)) {
    for (const d of readdirSync(instances, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => parCodePoint(a.name, b.name))) {
      for (const nom of readdirSync(join(instances, d.name)).filter((n) => n.endsWith('.jsonl')).sort(parCodePoint)) {
        const chemin = join(instances, d.name, nom);
        const lignes = lignesDe(chemin);
        const { erreurs: ecarts, enveloppes } = verifierJournal(lignes, lireJson(teteDe(chemin)));
        erreurs.push(...ecarts.map((e) => `miroir ${court(d.name)}/${nom}, ${e}`));
        if (enveloppes[0] && enveloppes[0].instance !== d.name) erreurs.push(`miroir ${court(d.name)}/${nom} : ses enveloppes sont d'une autre instance`);
      }
    }
  }
  return erreurs;
}

// ---- D1 : inscription et relevé ----

/**
 * Les contrôles de l'inscription, sans rien écrire : les journaux d'enveloppes du projet, vérifiés, d'une seule
 * instance, et ce que le registre du magasin en sait déjà.
 */
function examinerProjet(projet, magasin) {
  if (!magasin) return { erreurs: [SANS_MAGASIN] };
  const chemin = resolve(projet);
  // Depuis 1.16.0, seul le dépôt de tickets d'une application s'inscrit, jamais un dépôt de l'application (D15).
  const ecarts = verifierDepotDeTickets(chemin).ecarts;
  if (ecarts.length > 0) return { erreurs: [...ecarts.map((e) => `dépôt de tickets non conforme : ${e}`), `${chemin} : l'observatoire n'inscrit que le dépôt de tickets d'une application (observatoire:D15.INV-2)`] };
  const presents = lireJournauxDuProjet(chemin).filter((j) => j.lignes.length > 0);
  if (presents.length === 0) return { erreurs: [`${chemin} : aucun journal d'enveloppes (${JOURNAUX.join(', ')}) ; l'export de ses systèmes vient d'abord`] };
  const erreurs = presents.flatMap((j) => j.erreurs.map((e) => `${j.journal} altéré, ${e} : le projet n'est pas inscrit`));
  if (erreurs.length > 0) return { erreurs };
  const instance = presents[0].enveloppes[0].instance;
  if (presents.some((j) => j.enveloppes[0].instance !== instance)) return { erreurs: [`${chemin} : ses journaux viennent d'instances différentes`] };
  const lu = lireProjets(magasin);
  if (lu.erreur) return { erreurs: [lu.erreur] };
  const deja = lu.projets.find((p) => p.chemin === chemin);
  if (deja && deja.instance !== instance) return { erreurs: [`${chemin} : son instance a changé depuis son inscription ; un nouveau sel fait une nouvelle instance, à inscrire depuis un autre dossier`] };
  return { erreurs: [], chemin, presents, instance, deja: Boolean(deja), projets: lu.projets };
}

/** Inscrit un projet par son chemin ; son instance est celle de son journal d'enveloppes, vérifié. */
export function inscrire(projet, { magasin = magasinParDefaut() } = {}) {
  const x = examinerProjet(projet, magasin);
  if (x.erreurs.length > 0) return { erreurs: x.erreurs };
  if (x.deja) return { erreurs: [], instance: x.instance, deja: true };
  ecrireProjets(magasin, [...x.projets, { chemin: x.chemin, instance: x.instance }]);
  return { erreurs: [], instance: x.instance, deja: false };
}

/**
 * L'essai d'une inscription (D1.INV-4) : les contrôles d'`inscrire`, et ce que l'observatoire lirait du projet,
 * chaque journal présent, ses enveloppes et les systèmes qui y exportent, avec leur dernière version, et si
 * l'instance est déjà inscrite ; rien n'est inscrit ni écrit.
 */
export function essayerInscription(projet, { magasin = magasinParDefaut() } = {}) {
  const x = examinerProjet(projet, magasin);
  if (x.erreurs.length > 0) return { erreurs: x.erreurs };
  const journaux = x.presents.map((j) => {
    const parSysteme = new Map();
    for (const e of j.enveloppes) parSysteme.set(e.systeme.nom, e.systeme.version);
    return { journal: j.journal, enveloppes: j.enveloppes.length, systemes: [...parSysteme].sort(([a], [b]) => parCodePoint(a, b)).map(([nom, version]) => ({ nom, version })) };
  });
  return { erreurs: [], chemin: x.chemin, instance: court(x.instance), deja: x.deja, journaux };
}

/**
 * Relève les journaux des projets inscrits dans leurs miroirs, en ajout seul. Un journal altéré, ou réécrit
 * depuis le dernier relevé, est refusé et son miroir reste tel quel ; un projet introuvable garde son miroir.
 */
export function relever({ magasin = magasinParDefaut() } = {}) {
  const lu = lireProjets(magasin);
  if (lu.erreur) return { erreurs: [lu.erreur], avertissements: [], releves: [] };
  const alterations = verifierMagasin(magasin);
  if (alterations.length > 0) return { erreurs: alterations.map((e) => `magasin altéré, ${e} : rien n'est relevé`), avertissements: [], releves: [], altere: true };
  const erreurs = [];
  const avertissements = [];
  const releves = [];
  for (const p of lu.projets) {
    if (!existsSync(p.chemin)) {
      avertissements.push(`${p.chemin} : projet introuvable, son miroir reste tel quel`);
      continue;
    }
    for (const j of lireJournauxDuProjet(p.chemin)) {
      if (j.lignes.length === 0) continue;
      const nom = `${p.chemin}, ${j.journal}`;
      if (j.erreurs.length > 0) {
        erreurs.push(...j.erreurs.map((e) => `${nom} altéré, ${e} : son miroir reste tel quel`));
        continue;
      }
      const instance = j.enveloppes[0].instance;
      if (instance !== p.instance) {
        erreurs.push(`${nom} : instance changée depuis l'inscription : son miroir reste tel quel`);
        continue;
      }
      const chemin = miroirDe(magasin, instance, j.journal);
      const miroir = lignesDe(chemin);
      const commun = Math.min(miroir.length, j.lignes.length);
      if (miroir.slice(0, commun).some((l, i) => l !== j.lignes[i])) {
        erreurs.push(`${nom} : journal réécrit depuis le dernier relevé : son miroir reste tel quel`);
        continue;
      }
      const nouvelles = j.lignes.slice(miroir.length);
      if (nouvelles.length > 0) {
        mkdirSync(dirname(chemin), { recursive: true });
        appendFileSync(chemin, `${nouvelles.join('\n')}\n`);
        writeFileSync(teteDe(chemin), `${JSON.stringify({ schema: SCHEMA, numero: j.lignes.length, empreinte: sha256(j.lignes.at(-1)) })}\n`);
      }
      releves.push({ chemin: p.chemin, instance, journal: j.journal, ajoutees: nouvelles.length, total: Math.max(miroir.length, j.lignes.length) });
    }
  }
  return { erreurs, avertissements, releves };
}

/**
 * Enveloppes des miroirs, par instance ; celles d'un système ou d'une version que le dépôt ne connaît pas
 * sont écartées (D1.INV-3).
 */
function chargerMagasin(magasin, depot) {
  const connus = systemesConnus(depot);
  const parInstance = new Map();
  const ecartees = [];
  const toutes = new Map();
  const instances = magasin ? join(magasin, 'instances') : null;
  if (instances && existsSync(instances)) {
    for (const d of readdirSync(instances, { withFileTypes: true }).filter((e) => e.isDirectory()).sort((a, b) => parCodePoint(a.name, b.name))) {
      const xs = readdirSync(join(instances, d.name)).filter((n) => n.endsWith('.jsonl')).sort(parCodePoint)
        .flatMap((n) => lignesDe(join(instances, d.name, n)).map((l) => JSON.parse(l)));
      toutes.set(d.name, xs);
      parInstance.set(d.name, xs.filter((x) => {
        const systeme = connus.get(x.systeme.nom);
        const connu = systeme?.versions.has(x.systeme.version);
        if (!connu) ecartees.push({ instance: d.name, numero: x.numero, systeme: `${x.systeme.nom} ${x.systeme.version}`, raison: systeme ? 'version inconnue du dépôt' : 'système inconnu du dépôt' });
        return connu;
      }));
    }
  }
  return { parInstance, toutes, ecartees, connus };
}

// ---- D2 : confrontation entre instances ; D6 : entre systèmes ; D8 : de l'acceptable ; D9 : des kits ; D10 : des signaux ----

/**
 * Index des enveloppes d'une instance par système et par numéro : chaque système tient son journal, où les numéros
 * recommencent à 1, et une décision vise une enveloppe du même journal.
 */
const indexer = (xs) => new Map(xs.map((x) => [`${x.systeme.nom}:${x.numero}`, x]));
const viseeDe = (x, index) => (x.decision ? index.get(`${x.systeme.nom}:${x.decision.vise}`) : undefined);
/** Une réponse à un refus, dérogation ou faux refus, vise l'enveloppe du refus (socle, section 6.5). */
const repondAUnRefus = (x, index) => viseeDe(x, index)?.type === 'refus';
const estSignal = (x) => x.type !== 'decision' && !NATURES_NEUTRES.includes(x.nature) && !MOTIFS_GENERIQUES.includes(x.motif) && x.profondeur !== undefined;
const cleDe = (systeme, motif, profondeur) => `${systeme}|${motif}|${profondeur ?? ''}`;
/** Clé d'une proposition : un candidat par invariant, par règle, par valeur ou par signal ne se confond avec aucun retour ni aucune récurrence. */
const cleDeProposition = (sorte, systeme, motif, profondeur) => (PAR_SORTE.includes(sorte) ? `${sorte}|${systeme}|${motif}` : cleDe(systeme, motif, profondeur));
/** Motif d'un candidat par invariant : `ecart-` suivi de l'invariant, en minuscules et tirets. */
export const motifDInvariant = (invariant) => `ecart-${invariant.toLowerCase().replace(/[:.]/g, '-')}`;
/** Motif d'un candidat par faux refus : `faux-refus-` suivi de la règle, en minuscules et tirets. */
export const motifDeFauxRefus = (invariant) => `faux-refus-${invariant.toLowerCase().replace(/[:.]/g, '-')}`;
const PAR_REGLE = ['invariant', 'faux-refus']; // sortes de candidat qui portent un invariant et ses systèmes
const PAR_SORTE = [...PAR_REGLE, 'valeur', 'signal']; // sortes de candidat reconnues par leur sorte, leur système et leur motif
/**
 * Un écart se désigne par son instance et son ticket : l'ancre de l'enveloppe quand c'est un ticket, sinon son
 * journal source, qui pour le champ du générateur est le ticket ; à défaut, par sa source. Le même écart,
 * constaté par un système et décidé dans le registre d'un autre, a ainsi la même désignation.
 */
const ecartDe = (x, instance) => {
  const ticket = x.ancre?.nature === 'ticket' ? x.ancre.ref : x.source.journal;
  return ticket ? `${instance}|${ticket}` : `${instance}|${x.systeme.nom}|${x.source.format}|${x.source.numero}`;
};
const triReferences = (a, b) => {
  const [x, y] = [a, b].map((r) => r.split(':'));
  return parCodePoint(x[0], y[0]) || parCodePoint(x.length === 3 ? x[1] : '', y.length === 3 ? y[1] : '') || Number(x.at(-1)) - Number(y.at(-1));
};

/**
 * Candidats par invariant (D6) : un même invariant du dépôt, cité par des écarts ou des dérogations, quand ses
 * écarts distincts sont au moins deux et viennent de deux instances ou de deux systèmes. Il se propose à la
 * spécification qui le définit, à sa version courante. Une réponse à un refus n'en est pas : elle relève de D8.
 */
function parInvariant(parInstance, toutes, depot, connus) {
  const definis = invariantsDuDepot(depot);
  const groupes = new Map();
  for (const [instance, xs] of parInstance) {
    const index = indexer(toutes.get(instance));
    for (const x of xs) {
      if (!TYPES_ECART.includes(x.type) || repondAUnRefus(x, index) || x.invariant === undefined || !definis.has(x.invariant) || !connus.has(x.invariant.split(':')[0])) continue;
      const g = groupes.get(x.invariant) ?? { ecarts: new Set(), instances: new Set(), systemes: new Set(), references: new Set() };
      g.ecarts.add(ecartDe(x, instance));
      g.instances.add(instance);
      g.systemes.add(x.systeme.nom);
      g.references.add(`${court(instance)}:${x.systeme.nom}:${x.numero}`);
      groupes.set(x.invariant, g);
    }
  }
  return [...groupes]
    .filter(([, g]) => g.instances.size >= SEUIL_INSTANCES || (g.ecarts.size >= 2 && g.systemes.size >= 2))
    .map(([invariant, g]) => {
      const systeme = invariant.split(':')[0];
      return {
        sorte: 'invariant', systeme, motif: motifDInvariant(invariant), invariant, systemes: [...g.systemes].sort(parCodePoint), versions: [connus.get(systeme).courante],
        instances: g.instances.size, ecarts: g.ecarts.size, enveloppes: g.references.size, references: [...g.references].sort(triReferences),
      };
    });
}

/**
 * Confrontation de l'acceptable (D8). Pour chaque règle qu'un refus cite, le nombre de refus, de dérogations et
 * de faux refus, avec les systèmes et les instances où ils ont paru : une réponse compte sous la règle du refus
 * qu'elle vise. Une règle que le dépôt définit, déclarée infondée par des faux refus dans au moins deux instances
 * distinctes, fait un candidat « règle trop large », proposé à la spécification qui la définit, à sa version
 * courante, avec les systèmes qui ont relevé ces faux refus. Un refus sans faux refus ne fait que se compter.
 */
function parRegle(parInstance, toutes, depot, connus) {
  const definis = invariantsDuDepot(depot);
  const regles = new Map();
  for (const [instance, xs] of parInstance) {
    const index = indexer(toutes.get(instance));
    for (const x of xs) {
      const refus = x.type === 'refus' ? x : repondAUnRefus(x, index) ? viseeDe(x, index) : null;
      const invariant = refus?.invariant ?? x.invariant;
      if (!refus || invariant === undefined) continue;
      const sorte = x.type === 'refus' ? 'refus' : x.type === 'derogation' ? 'derogations' : x.type === 'decision' && x.decision.valeur === 'refusee' ? 'fauxRefus' : null;
      if (!sorte) continue;
      const g = regles.get(invariant) ?? { refus: 0, derogations: 0, fauxRefus: 0, systemes: new Set(), instances: new Set(), faux: { instances: new Set(), systemes: new Set(), references: new Set() } };
      g[sorte]++;
      g.systemes.add(x.systeme.nom);
      g.instances.add(instance);
      if (sorte === 'fauxRefus') {
        g.faux.instances.add(instance);
        g.faux.systemes.add(x.systeme.nom);
        g.faux.references.add(`${court(instance)}:${x.systeme.nom}:${x.numero}`);
      }
      regles.set(invariant, g);
    }
  }
  const entrees = [...regles].sort(([a], [b]) => parCodePoint(a, b));
  const acceptable = entrees.map(([invariant, g]) => ({
    invariant, refus: g.refus, derogations: g.derogations, fauxRefus: g.fauxRefus, systemes: [...g.systemes].sort(parCodePoint), instances: g.instances.size,
  }));
  const candidats = entrees
    .filter(([invariant, g]) => g.faux.instances.size >= SEUIL_INSTANCES && definis.has(invariant) && connus.has(invariant.split(':')[0]))
    .map(([invariant, g]) => {
      const systeme = invariant.split(':')[0];
      return {
        sorte: 'faux-refus', systeme, motif: motifDeFauxRefus(invariant), invariant, systemes: [...g.faux.systemes].sort(parCodePoint), versions: [connus.get(systeme).courante],
        instances: g.faux.instances.size, enveloppes: g.faux.references.size, references: [...g.faux.references].sort(triReferences),
      };
    });
  return { acceptable, candidats };
}

/**
 * Confrontation des kits (D9). Un kit se reconnaît à son ancre de nature `kit`, et son environnement à son motif,
 * `kit-dev`, `kit-test` (socle, section 6.6) ou `kit-demo` (section 6.1) ; ses étapes, d'un même système et d'une
 * même instance, partagent son ancre. Pour chaque système et chaque environnement : les kits remis, validés,
 * appliqués, en échec et défaits, ceux qui, validés, attendent leur application, et les kits test et, depuis 1.9.0,
 * démo appliqués sans nettoyage déclaré, leur retour arrière, avec le nombre d'instances. Des comptes seulement : un
 * kit ne cite aucune règle, et ne fait ni retour, ni récurrence, ni candidat.
 */
function parKit(parInstance) {
  const kits = new Map();
  for (const [instance, xs] of parInstance) {
    for (const x of xs) {
      if (x.ancre?.nature !== 'kit' || !/^kit-[a-z]+$/.test(x.motif)) continue;
      const cle = `${instance}|${x.systeme.nom}|${x.ancre.ref}`;
      const k = kits.get(cle) ?? { instance, systeme: x.systeme.nom, environnement: x.motif.slice(4), etapes: new Set() };
      k.etapes.add(x.nature);
      kits.set(cle, k);
    }
  }
  const groupes = new Map();
  for (const k of kits.values()) {
    const cle = `${k.systeme}|${k.environnement}`;
    const g = groupes.get(cle) ?? { systeme: k.systeme, environnement: k.environnement, remis: 0, valides: 0, appliques: 0, echecs: 0, retoursArriere: 0, enAttente: 0, nonNettoyes: 0, instances: new Set() };
    const a = (n) => k.etapes.has(n);
    g.remis += a('remis') ? 1 : 0;
    g.valides += a('validation') ? 1 : 0;
    g.appliques += a('applique') ? 1 : 0;
    g.echecs += a('echec') ? 1 : 0;
    g.retoursArriere += a('retour-arriere') ? 1 : 0;
    g.enAttente += a('validation') && !a('applique') && !a('echec') ? 1 : 0;
    g.nonNettoyes += ['test', 'demo'].includes(k.environnement) && a('applique') && !a('retour-arriere') ? 1 : 0;
    g.instances.add(k.instance);
    groupes.set(cle, g);
  }
  return [...groupes.values()]
    .sort((a, b) => parCodePoint(`${a.systeme}|${a.environnement}`, `${b.systeme}|${b.environnement}`))
    .map((g) => ({ ...g, instances: g.instances.size }));
}

const POINT = /^point-v[0-5]$/;
const mediane = (xs) => {
  if (xs.length === 0) return null;
  const tri = [...xs].sort((a, b) => a - b);
  const m = Math.floor(tri.length / 2);
  return tri.length % 2 === 1 ? tri[m] : Math.round((tri[m - 1] + tri[m]) / 2);
};

/**
 * Confrontation des signaux (D10), deux signaux du deuxième couplage (EVOLUTION.md, section 10.6) : les décisions
 * aux points de validation et leurs délais. Une présentation est une observation de nature `presente`, de motif
 * `point-` suivi du point ; sa décision, une décision qui la vise, dans le journal de son système, avec la mesure
 * `delai-decision` (socle, section 6.7). Pour chaque système et chaque point : présentations, décisions retenues,
 * amendées et refusées, présentations en attente, délais médian et maximal, en secondes, et instances. Des comptes
 * seulement : un signal ne cite aucune règle, ne fait ni retour, ni récurrence, ni candidat, et ne classe personne.
 */
function parSignal(parInstance, toutes) {
  const groupes = new Map();
  for (const [instance, xs] of parInstance) {
    const index = indexer(toutes.get(instance));
    const decidees = new Set();
    for (const x of xs) {
      if (x.type === 'decision' && POINT.test(x.motif) && viseeDe(x, index)?.nature === 'presente') decidees.add(`${x.systeme.nom}:${x.decision.vise}`);
    }
    for (const x of xs) {
      if (!POINT.test(x.motif)) continue;
      const presentation = x.type === 'observation' && x.nature === 'presente';
      const decision = x.type === 'decision' && viseeDe(x, index)?.nature === 'presente';
      if (!presentation && !decision) continue;
      const cle = `${x.systeme.nom}|${x.motif}`;
      const g = groupes.get(cle) ?? { systeme: x.systeme.nom, point: x.motif.slice(6).toUpperCase(), presentes: 0, retenues: 0, amendees: 0, refusees: 0, enAttente: 0, delais: [], instances: new Set() };
      if (presentation) {
        g.presentes++;
        if (!decidees.has(`${x.systeme.nom}:${x.numero}`)) g.enAttente++;
      } else {
        g[{ retenue: 'retenues', amendee: 'amendees', refusee: 'refusees' }[x.decision.valeur]]++;
        if (x.mesure?.nom === 'delai-decision') g.delais.push(x.mesure.valeur);
      }
      g.instances.add(instance);
      groupes.set(cle, g);
    }
  }
  return [...groupes.values()]
    .sort((a, b) => parCodePoint(`${a.systeme}|${a.point}`, `${b.systeme}|${b.point}`))
    .map(({ delais, instances, ...g }) => ({ ...g, delaiMedian: mediane(delais), delaiMax: delais.length > 0 ? Math.max(...delais) : null, instances: instances.size }));
}

// ---- D10.INV-2 : candidats par signal (plan du jalon J4d) ----

/** Le système qui présente aux points de validation, et à qui va une proposition par signal (plan de J4d, S2). */
export const AGENT2DEV = 'agent2dev';
export const SEUIL_DELAI = 24 * 3600; // aux points de validation : un délai médian d'au moins 24 heures, en secondes
/**
 * Les signaux qui proposent (plan de J4d, S1) : leur motif de proposition, la clause du catalogue qu'ils observent
 * (EVOLUTION.md, section 10.6) et ce avec quoi le corps les fait lire.
 */
export const SIGNAUX = {
  'signal-delai-decision': { clause: 'agents-paralleles-gitlab', nom: 'le délai médian de décision aux points de validation', lu: 'les présentations en attente et les demandes menées de front, que l\'export ne porte pas' },
  'signal-point-v2': { clause: 'agent-tdd-jira', nom: 'les critères et scénarios amendés ou refusés au point V2', lu: 'les présentations du point V2' },
};

/** Les décisions d'Agent2Dev aux points de validation, dans les enveloppes d'une instance : point, valeur, délai, version. */
function decisionsAuxPoints(xs, index) {
  return xs
    .filter((x) => x.systeme.nom === AGENT2DEV && x.type === 'decision' && POINT.test(x.motif) && viseeDe(x, index)?.nature === 'presente')
    .map((x) => ({ numero: x.numero, point: x.motif, valeur: x.decision.valeur, delai: x.mesure?.nom === 'delai-decision' ? x.mesure.valeur : null, version: x.systeme.version }));
}

/**
 * Un signal sur des décisions : celles qu'il retient, sa mesure et s'il atteint son seuil. Au point V2, le nombre
 * de décisions amendées ou refusées, qui l'atteint quand il fait la moitié au moins ; aux points de validation, le
 * délai médian des décisions qui en portent un, qui l'atteint à 24 heures.
 */
export function mesurerSignal(motif, decisions) {
  if (motif === 'signal-point-v2') {
    const ds = decisions.filter((d) => d.point === 'point-v2');
    const amendees = ds.filter((d) => ['amendee', 'refusee'].includes(d.valeur)).length;
    return { decisions: ds.length, amendees, atteint: ds.length > 0 && 2 * amendees >= ds.length, retenues: ds };
  }
  const ds = decisions.filter((d) => d.delai !== null);
  const m = mediane(ds.map((d) => d.delai));
  return { decisions: ds.length, mediane: m, atteint: m !== null && m >= SEUIL_DELAI, retenues: ds };
}
const sansRetenues = ({ retenues, atteint, ...m }) => m;

/**
 * Candidats par signal (D10.INV-2 ; plan de J4d, S1 à S3) : dans une instance, au moins vingt décisions d'Agent2Dev
 * qu'un signal retient, et son seuil atteint, font un candidat de la sorte `signal`, à `agent2dev`, dès une
 * instance. Ses références sont ces décisions ; ses versions, celles d'Agent2Dev qui les ont prises ; ses mesures,
 * celles de chaque instance qui le porte.
 */
function parSignalPropose(parInstance, toutes) {
  const groupes = new Map();
  for (const [instance, xs] of parInstance) {
    const decisions = decisionsAuxPoints(xs, indexer(toutes.get(instance)));
    for (const motif of Object.keys(SIGNAUX)) {
      const m = mesurerSignal(motif, decisions);
      if (m.decisions < SEUIL_DECISIONS || !m.atteint) continue;
      const g = groupes.get(motif) ?? { motif, instances: new Set(), references: new Set(), versions: new Set(), mesures: [] };
      g.instances.add(instance);
      for (const d of m.retenues) {
        g.references.add(`${court(instance)}:${d.numero}`);
        g.versions.add(d.version);
      }
      g.mesures.push({ instance: court(instance), ...sansRetenues(m) });
      groupes.set(motif, g);
    }
  }
  return [...groupes.values()].sort((a, b) => parCodePoint(a.motif, b.motif)).map((g) => ({
    sorte: 'signal', systeme: AGENT2DEV, motif: g.motif, versions: [...g.versions].sort(comparerVersions), instances: g.instances.size,
    enveloppes: g.references.size, references: [...g.references].sort(triReferences), mesures: g.mesures.sort((a, b) => parCodePoint(a.instance, b.instance)),
  }));
}

// ---- D14 : confrontation des campagnes ----

export const ORCHESTRATEUR = 'orchestrateur-c7e';
const FORMAT_EVALUATION = 'orchestrateur.evaluation/1';
const FORMAT_RESULTAT = 'orchestrateur.resultat/1';
/** Indicateur de chaque motif d'une campagne : Q, la qualité ; R, la maîtrise des risques (socle, section 6.9). */
export const INDICATEURS = { 'valeur-q': 'Q', 'valeur-r': 'R' };
const NOMS_INDICATEURS = { 'valeur-q': 'Q, la qualité', 'valeur-r': 'R, la maîtrise des risques' };
export const VERDICTS = ['observe', 'non-observe', 'contraire', 'indecidable'];
/** Verdicts sans effet observé : chacun fait un candidat « valeur » (plan de J4 complet, C4). */
const SANS_EFFET = ['non-observe', 'contraire'];
/** Une enveloppe de campagne de l'orchestrateur : une évaluation ou un verdict, ancrés à leur campagne. */
const deCampagne = (x) => x.systeme.nom === ORCHESTRATEUR && x.ancre?.nature === 'campagne' && x.motif in INDICATEURS && [FORMAT_EVALUATION, FORMAT_RESULTAT].includes(x.source.format);
const estVerdict = (x) => deCampagne(x) && x.source.format === FORMAT_RESULTAT && VERDICTS.includes(x.nature);

/**
 * Confrontation des campagnes (D14) : les campagnes de mesure closes de l'orchestrateur, sorties de leur instance
 * d'un bloc (socle, section 6.9). Pour chaque instance et chaque campagne, désignée par sa référence tronquée : la
 * version de la méthode évaluée, les tickets évalués, et pour Q et R le verdict et les paires évaluées. Un verdict
 * non observé ou contraire fait un candidat « valeur », un par indicateur, dès une instance ; un verdict observé ou
 * indécidable n'en fait pas.
 */
function parCampagne(parInstance) {
  const campagnes = new Map();
  const groupes = new Map();
  for (const [instance, xs] of parInstance) {
    for (const x of xs) {
      if (!deCampagne(x)) continue;
      const cle = `${instance}|${x.source.journal}`;
      const c = campagnes.get(cle) ?? { instance: court(instance), campagne: x.source.journal.slice(0, 8), methode: x.systeme.version, tickets: new Set(), Q: null, R: null };
      if (x.source.format === FORMAT_EVALUATION) c.tickets.add(x.source.numero);
      else if (estVerdict(x)) {
        const paires = x.mesure?.nom === 'paires-evaluees' ? x.mesure.valeur : null;
        c[INDICATEURS[x.motif]] = { verdict: x.nature, paires };
        if (SANS_EFFET.includes(x.nature)) {
          const g = groupes.get(x.motif) ?? { motif: x.motif, instances: new Set(), references: new Set(), versions: new Set(), verdicts: [] };
          g.instances.add(instance);
          g.references.add(`${court(instance)}:${x.numero}`);
          g.versions.add(x.systeme.version);
          g.verdicts.push({ reference: `${court(instance)}:${x.numero}`, verdict: x.nature, paires, methode: x.systeme.version });
          groupes.set(x.motif, g);
        }
      }
      campagnes.set(cle, c);
    }
  }
  const rubrique = [...campagnes.values()]
    .sort((a, b) => parCodePoint(`${a.instance}|${a.campagne}`, `${b.instance}|${b.campagne}`))
    .map(({ tickets, ...c }) => ({ ...c, evaluations: tickets.size }));
  const candidats = [...groupes.values()].sort((a, b) => parCodePoint(a.motif, b.motif)).map((g) => ({
    sorte: 'valeur', systeme: ORCHESTRATEUR, motif: g.motif, versions: [...g.versions].sort(comparerVersions), instances: g.instances.size,
    enveloppes: g.references.size, references: [...g.references].sort(triReferences), verdicts: g.verdicts.sort((a, b) => triReferences(a.reference, b.reference)),
  }));
  return { campagnes: rubrique, candidats };
}

const REVISION = 'revision-constitution';
const PAR_SENS = { premiere: 'premieres', neutre: 'neutres', renforcement: 'renforcements', relachement: 'relachements' };
const PAR_AVIS = { favorable: 'favorables', reserve: 'reserves', defavorable: 'defavorables' };

/**
 * Confrontation des révisions (D12) : les révisions de la constitution du binôme, sa forme propre dans l'instance
 * (EVOLUTION.md, section 10.7 ; socle, section 6.8). Une publication est une observation du référent, de motif
 * `revision-constitution`, de nature son sens, avec la mesure `relachements` ; un examen, une observation de
 * l'observateur extérieur, de nature son avis. Pour chaque système : publications par sens, entrées relâchées,
 * examens par avis, et instances. Des comptes seulement, sans candidat ni proposition.
 */
function parRevision(parInstance) {
  const groupes = new Map();
  for (const [instance, xs] of parInstance) {
    for (const x of xs) {
      if (x.motif !== REVISION || x.type !== 'observation') continue;
      const examen = x.sujet === 'observateur-externe';
      const compte = examen ? PAR_AVIS[x.nature] : PAR_SENS[x.nature];
      if (!compte) continue;
      const g = groupes.get(x.systeme.nom) ?? { systeme: x.systeme.nom, publications: 0, premieres: 0, neutres: 0, renforcements: 0, relachements: 0, entreesRelachees: 0, examens: 0, favorables: 0, reserves: 0, defavorables: 0, instances: new Set() };
      g[compte]++;
      if (examen) g.examens++;
      else {
        g.publications++;
        if (x.mesure?.nom === 'relachements') g.entreesRelachees += x.mesure.valeur;
      }
      g.instances.add(instance);
      groupes.set(x.systeme.nom, g);
    }
  }
  return [...groupes.values()].sort((a, b) => parCodePoint(a.systeme, b.systeme)).map((g) => ({ ...g, instances: g.instances.size }));
}

/**
 * Retours, récurrences, invariants, règles trop larges, valeurs et signaux candidats. Un retour : une proposition
 * d'instance qui vise une spécification, qu'une décision humaine de l'instance a retenue, dès une instance. Une
 * récurrence : un même motif, à la même profondeur, pour un même système, dans au moins deux instances distinctes.
 * Un invariant : un même invariant du dépôt, relevé par des écarts distincts de deux systèmes ou de deux instances.
 * Une règle trop large : une règle de l'acceptable déclarée infondée par des faux refus dans au moins deux
 * instances. Une valeur : un verdict de campagne sans effet observé. Un signal : un signal du binôme au-delà de son
 * seuil, sur vingt décisions d'une instance.
 */
export function confronter({ magasin = magasinParDefaut(), depot = RACINE } = {}) {
  const r = relever({ magasin });
  if (r.altere || !magasin) return { erreurs: r.erreurs, avertissements: [], candidats: [], acceptable: [], kits: [], signaux: [], revisions: [], campagnes: [], ecartees: 0, instances: 0 };
  const { parInstance, toutes, ecartees, connus } = chargerMagasin(magasin, depot);
  const groupes = new Map();
  const ajouter = (x, instance, retour, ...refs) => {
    const cle = cleDe(x.systeme.nom, x.motif, x.profondeur);
    const g = groupes.get(cle) ?? { systeme: x.systeme.nom, motif: x.motif, profondeur: x.profondeur, retour: false, instances: new Set(), references: new Set(), versions: new Set() };
    g.retour ||= retour;
    g.instances.add(instance);
    g.versions.add(x.systeme.version);
    for (const y of refs) g.references.add(`${court(instance)}:${y.numero}`);
    groupes.set(cle, g);
  };
  for (const [instance, xs] of parInstance) {
    const index = indexer(toutes.get(instance));
    for (const x of xs) {
      if (estSignal(x)) ajouter(x, instance, false, x);
      if (x.type === 'decision' && ['retenue', 'amendee'].includes(x.decision?.valeur)) {
        const p = viseeDe(x, index);
        if (p?.type === 'proposition' && p.cible === 'specification') ajouter(p, instance, true, p, x);
      }
    }
  }
  const candidats = [...groupes.values()]
    .filter((g) => g.retour || g.instances.size >= SEUIL_INSTANCES)
    .map((g) => ({
      sorte: g.retour ? 'retour' : 'recurrence', systeme: g.systeme, motif: g.motif, profondeur: g.profondeur,
      versions: [...g.versions].sort(comparerVersions), instances: g.instances.size, enveloppes: g.references.size, references: [...g.references].sort(triReferences),
    }))
    .sort((a, b) => parCodePoint(cleDe(a.systeme, a.motif, a.profondeur), cleDe(b.systeme, b.motif, b.profondeur)));
  candidats.push(...parInvariant(parInstance, toutes, depot, connus).sort((a, b) => parCodePoint(a.invariant, b.invariant)));
  const { acceptable, candidats: regles } = parRegle(parInstance, toutes, depot, connus);
  candidats.push(...regles);
  const { campagnes, candidats: valeurs } = parCampagne(parInstance);
  candidats.push(...valeurs);
  candidats.push(...parSignalPropose(parInstance, toutes));
  return { erreurs: r.erreurs, avertissements: r.avertissements, candidats, acceptable, kits: parKit(parInstance), signaux: parSignal(parInstance, toutes), revisions: parRevision(parInstance), campagnes, ecartees: ecartees.length, instances: parInstance.size };
}

// ---- D3 : état de l'écosystème ----

/** Pour chaque instance, chaque système qui exporte, comparé à sa version publiée. */
export function etat({ magasin = magasinParDefaut(), depot = RACINE } = {}) {
  const r = relever({ magasin });
  if (r.altere || !magasin) return { erreurs: r.erreurs, avertissements: [], instances: [], ecartees: 0, propositions: {} };
  const { toutes, ecartees, connus } = chargerMagasin(magasin, depot);
  const { projets } = lireProjets(magasin);
  const instances = [...toutes].map(([instance, xs]) => {
    const parSysteme = new Map();
    for (const x of xs) parSysteme.set(x.systeme.nom, [...(parSysteme.get(x.systeme.nom) ?? []), x]);
    const systemes = [...parSysteme].sort(([a], [b]) => parCodePoint(a, b)).map(([nom, ys]) => {
      const derniere = ys.at(-1).systeme.version;
      const publie = connus.get(nom);
      const ecart = !publie?.versions.has(derniere) ? 'inconnue' : derniere === publie.courante ? 'a-jour' : 'en-retard';
      return { nom, versions: [...new Set(ys.map((y) => y.systeme.version))].sort(comparerVersions), derniere, publiee: publie?.courante ?? null, ecart, enveloppes: ys.length };
    });
    return { instance: court(instance), chemins: projets.filter((p) => p.instance === instance).map((p) => p.chemin), enveloppes: xs.length, derniere: xs.at(-1)?.date ?? null, systemes };
  });
  const { propositions } = lirePropositions(depot);
  const statuts = {};
  for (const p of propositions) statuts[p.entete.statut] = (statuts[p.entete.statut] ?? 0) + 1;
  return { erreurs: r.erreurs, avertissements: r.avertissements, instances, ecartees: ecartees.length, propositions: statuts };
}

// ---- D3.INV-2 : la ligne des instances lues ----

const SORTES_DE_CANDIDAT = [['retour', 'retour', 'retours', false], ['recurrence', 'récurrence', 'récurrences', true], ['invariant', 'invariant', 'invariants', false], ['faux-refus', 'règle trop large', 'règles trop larges', true], ['valeur', 'valeur', 'valeurs', true], ['signal', 'signal', 'signaux', false]];
const STATUTS = [['ouverte', 'ouverte', 'ouvertes'], ['ratifiee', 'ratifiée', 'ratifiées'], ['refusee', 'refusée', 'refusées']];
/** Un nombre et son nom, « aucun » ou « aucune » à zéro. */
const compte = (n, un, plusieurs, feminin) => (n === 0 ? `${feminin ? 'aucune' : 'aucun'} ${un}` : `${n} ${n > 1 ? plusieurs : un}`);

/**
 * Le résumé des instances du magasin du poste (D3.INV-2) : instances et enveloppes, celles qu'il écarte, les
 * instances de chaque système que le dépôt connaît, les candidats par sorte, les propositions du dépôt par statut.
 * Des nombres et des noms de spécification seulement : ni empreinte d'instance, ni date d'enveloppe, ni chemin.
 */
export function resumerInstances({ magasin = magasinParDefaut(), depot = RACINE } = {}) {
  const e = etat({ magasin, depot });
  if (e.erreurs.length > 0) return { erreurs: e.erreurs, avertissements: e.avertissements };
  const c = confronter({ magasin, depot });
  const parSysteme = new Map();
  for (const i of e.instances) for (const s of i.systemes) if (s.publiee !== null) parSysteme.set(s.nom, (parSysteme.get(s.nom) ?? 0) + 1);
  return {
    erreurs: c.erreurs,
    avertissements: e.avertissements,
    resume: {
      instances: e.instances.length,
      enveloppes: e.instances.reduce((n, i) => n + i.enveloppes, 0),
      ecartees: e.ecartees,
      systemes: [...parSysteme].sort(([a], [b]) => parCodePoint(a, b)).map(([nom, instances]) => ({ nom, instances })),
      candidats: Object.fromEntries(SORTES_DE_CANDIDAT.map(([s]) => [s, c.candidats.filter((x) => x.sorte === s).length])),
      propositions: Object.fromEntries(STATUTS.map(([s]) => [s, e.propositions[s] ?? 0])),
    },
  };
}

/** La ligne qu'un développeur cite au CHANGELOG, telle que `etat --ligne` l'écrit (D3.INV-2). */
export function ligneDesInstances(r, date) {
  const systemes = r.systemes.length > 0 ? r.systemes.map((s) => `${s.nom} ${s.instances}`).join(', ') : 'aucun';
  const candidats = SORTES_DE_CANDIDAT.map(([s, un, plusieurs, feminin]) => compte(r.candidats[s], un, plusieurs, feminin)).join(', ');
  const propositions = STATUTS.map(([s, un, plusieurs]) => compte(r.propositions[s], un, plusieurs, true)).join(', ');
  return `- Instances lues (magasin du poste, le ${date}) : ${compte(r.instances, 'instance', 'instances', true)}, ${compte(r.enveloppes, 'enveloppe', 'enveloppes', true)}, dont ${compte(r.ecartees, 'écartée', 'écartées', true)} ; instances par système : ${systemes} ; candidats : ${candidats} ; propositions du dépôt : ${propositions}`;
}

const LIGNE_INSTANCES = /^- Instances lues \(magasin du poste, le (\d{4}-\d{2}-\d{2})\) : (.+) ; instances par système : (.+) ; candidats : (.+) ; propositions du dépôt : (.+)$/;
const nombreDe = (texte) => (/^aucune? /.test(texte) ? 0 : /^\d+ /.test(texte) ? Number(texte.split(' ')[0]) : null);

/**
 * Relit une ligne « Instances lues » et la récrit : sa forme est celle qu'écrit `etat --ligne` si la ligne récrite
 * est la même ; chaque système est une spécification du dépôt, dans au plus autant d'instances qu'en compte la ligne.
 */
export function controlerLigneDesInstances(ligne, specifications) {
  const m = LIGNE_INSTANCES.exec(ligne);
  if (!m) return ['la forme qu\'écrit etat --ligne est attendue'];
  const [, date, tete, listeSystemes, listeCandidats, listePropositions] = m;
  const erreurs = [];
  if (!chaine(date, JOUR) || Number.isNaN(Date.parse(`${date}T00:00:00Z`))) erreurs.push(`date « ${date} » : AAAA-MM-JJ`);
  const [instances, enveloppes, ecartees] = (/^(.+), (.+), dont (.+)$/.exec(tete) ?? []).slice(1).map((x) => (x === undefined ? null : nombreDe(x)));
  const systemes = listeSystemes === 'aucun' ? [] : listeSystemes.split(', ').map((s) => {
    const n = /^([a-z0-9-]+) (\d+)$/.exec(s);
    return n ? { nom: n[1], instances: Number(n[2]) } : null;
  });
  const parSorte = listeCandidats.split(', ').map(nombreDe);
  const parStatut = listePropositions.split(', ').map(nombreDe);
  if ([instances, enveloppes, ecartees].includes(null) || systemes.includes(null) || parSorte.length !== SORTES_DE_CANDIDAT.length || parStatut.length !== STATUTS.length || [...parSorte, ...parStatut].includes(null)) {
    return [...erreurs, 'la forme qu\'écrit etat --ligne est attendue'];
  }
  const r = {
    instances, enveloppes, ecartees, systemes: [...systemes].sort((x, y) => parCodePoint(x.nom, y.nom)),
    candidats: Object.fromEntries(SORTES_DE_CANDIDAT.map(([s], k) => [s, parSorte[k]])),
    propositions: Object.fromEntries(STATUTS.map(([s], k) => [s, parStatut[k]])),
  };
  if (ligneDesInstances(r, date) !== ligne) erreurs.push('la forme qu\'écrit etat --ligne est attendue : accords, ordre des sortes et des statuts, systèmes par ordre alphabétique');
  for (const s of systemes) {
    if (!specifications.has(s.nom)) erreurs.push(`système « ${s.nom} » : une spécification du dépôt`);
    if (s.instances < 1 || s.instances > instances) erreurs.push(`système ${s.nom} : de 1 à ${instances} instances`);
  }
  if (ecartees > enveloppes) erreurs.push('plus d\'enveloppes écartées que lues');
  return erreurs;
}

/**
 * Les lignes « Instances lues » du CHANGELOG (D3.INV-2) : chacune de la forme qu'écrit `etat --ligne`. Le
 * vérificateur en contrôle la forme ; il n'en recalcule pas les nombres, le magasin restant sur le poste.
 */
export function controlerInstancesLues({ depot = RACINE } = {}) {
  const changelog = join(depot, 'CHANGELOG.md');
  if (!existsSync(changelog)) return { erreurs: [], lignes: 0 };
  const specifications = new Set(existsSync(join(depot, 'specs')) ? readdirSync(join(depot, 'specs')).filter((n) => existsSync(join(depot, 'specs', n, 'manifest.json'))) : []);
  const lignes = lire(changelog).split('\n').filter((l) => l.startsWith('- Instances lues'));
  return { erreurs: lignes.flatMap((l) => controlerLigneDesInstances(l, specifications).map((e) => `CHANGELOG, « ${l.slice(0, 60)}… » : ${e}`)), lignes: lignes.length };
}

// ---- D4 : propositions ----

const CLES_PROPOSITION = ['format', 'date', 'systeme', 'versions', 'sorte', 'motif', 'invariant', 'systemes', 'profondeur', 'instances', 'enveloppes', 'references', 'statut', 'version', 'pr'];
const LISTES_PROPOSITION = ['versions', 'systemes', 'references'];

/**
 * En-tête d'une proposition et ses écarts au format `observatoire.proposition/1` (D4.INV-1) : rien que des
 * valeurs minimisées, système, versions, sorte, motif, profondeur, nombres, références tronquées, statut ;
 * pour une proposition par invariant ou par faux refus, l'invariant du dépôt et les systèmes qui l'ont relevé.
 */
export function controlerProposition(texte) {
  const lignes = texte.replace(/^﻿/, '').replace(/\r\n/g, '\n').split('\n');
  if (lignes[0] !== '---') return { entete: null, erreurs: ['en-tête absent : la proposition commence par ---'] };
  const fin = lignes.indexOf('---', 1);
  if (fin === -1) return { entete: null, erreurs: ['en-tête non fermé par ---'] };
  const entete = {};
  const erreurs = [];
  for (const ligne of lignes.slice(1, fin)) {
    const m = /^([a-z]+): (.+)$/.exec(ligne);
    if (!m) {
      erreurs.push(`ligne d'en-tête mal formée : « ${ligne} »`);
      continue;
    }
    const [, cle, brut] = m;
    if (!CLES_PROPOSITION.includes(cle)) erreurs.push(`clé inconnue ${cle}`);
    if (cle in entete) erreurs.push(`clé répétée ${cle}`);
    if (LISTES_PROPOSITION.includes(cle)) {
      const l = /^\[(.*)\]$/.exec(brut);
      entete[cle] = l ? l[1].split(',').map((s) => s.trim()).filter(Boolean) : null;
    } else entete[cle] = ['instances', 'enveloppes', 'pr'].includes(cle) && /^\d+$/.test(brut) ? Number(brut) : brut;
  }
  const requis = ['format', 'date', 'systeme', 'versions', 'sorte', 'motif', 'instances', 'enveloppes', 'references', 'statut'];
  for (const k of requis) if (!(k in entete)) erreurs.push(`clé requise absente ${k}`);
  if (erreurs.length > 0) return { entete, erreurs };
  if (entete.format !== FORMAT_PROPOSITION) erreurs.push(`format « ${entete.format} », attendu ${FORMAT_PROPOSITION}`);
  if (!chaine(entete.date, JOUR)) erreurs.push(`date « ${entete.date} » : AAAA-MM-JJ`);
  if (!chaine(entete.systeme, NOM)) erreurs.push(`systeme « ${entete.systeme} » : le nom d'une spécification`);
  if (!Array.isArray(entete.versions) || entete.versions.length === 0 || !entete.versions.every((v) => VERSION.test(v))) erreurs.push('versions : une liste de versions x.y.z');
  if (!['retour', 'recurrence', ...PAR_SORTE].includes(entete.sorte)) erreurs.push(`sorte « ${entete.sorte} » : retour, recurrence, invariant, faux-refus, valeur ou signal`);
  if (entete.sorte === 'valeur') {
    if (entete.systeme !== ORCHESTRATEUR) erreurs.push(`systeme « ${entete.systeme} » : ${ORCHESTRATEUR}, pour une proposition par valeur`);
    if (!(entete.motif in INDICATEURS)) erreurs.push(`motif « ${entete.motif} » : valeur-q ou valeur-r, l'indicateur sans effet observé`);
    if (entete.profondeur !== undefined) erreurs.push('profondeur : aucune pour une proposition par valeur');
  }
  if (entete.sorte === 'signal') {
    if (entete.systeme !== AGENT2DEV) erreurs.push(`systeme « ${entete.systeme} » : ${AGENT2DEV}, pour une proposition par signal`);
    if (!(entete.motif in SIGNAUX)) erreurs.push(`motif « ${entete.motif} » : ${Object.keys(SIGNAUX).join(' ou ')}, le signal au-delà de son seuil`);
    if (entete.profondeur !== undefined) erreurs.push('profondeur : aucune pour une proposition par signal');
  }
  if (!chaine(entete.motif, MOTIF)) erreurs.push(`motif « ${entete.motif} » : minuscules et tirets`);
  if (entete.profondeur !== undefined && !LISTES.profondeur.includes(entete.profondeur)) erreurs.push(`profondeur « ${entete.profondeur} » hors de la liste`);
  for (const k of ['instances', 'enveloppes']) if (!entier(entete[k])) erreurs.push(`${k} : un entier, à partir de 1`);
  const parInvariant = PAR_REGLE.includes(entete.sorte);
  if (parInvariant) {
    const motifAttendu = entete.sorte === 'invariant' ? motifDInvariant : motifDeFauxRefus;
    if (!chaine(entete.invariant, INVARIANT) || entete.invariant.split(':')[0] !== entete.systeme) erreurs.push('invariant : l\'identifiant d\'un invariant du dépôt, préfixé par la spécification visée');
    else if (entete.motif !== motifAttendu(entete.invariant)) erreurs.push(`motif « ${entete.motif} » : ${motifAttendu(entete.invariant)}, celui de l'invariant`);
    if (!Array.isArray(entete.systemes) || entete.systemes.length === 0 || !entete.systemes.every((s) => NOM.test(s))) erreurs.push('systemes : la liste des systèmes qui ont relevé l\'invariant');
    if (entete.profondeur !== undefined) erreurs.push('profondeur : aucune pour une proposition par invariant ou par faux refus');
  } else if (entete.invariant !== undefined || entete.systemes !== undefined) erreurs.push('invariant, systemes : seulement pour une proposition par invariant ou par faux refus');
  const references = Array.isArray(entete.references) && entete.references.length > 0;
  if (!references || !entete.references.every((r) => (parInvariant ? REFERENCE_SYSTEME.test(r) && entete.systemes?.includes(r.split(':')[1]) : REFERENCE.test(r)))) {
    erreurs.push(parInvariant ? 'references : une liste de références tronquées, instance:systeme:numero, d\'un système de la liste' : 'references : une liste de références tronquées, instance:numero');
  }
  if (!['ouverte', 'ratifiee', 'refusee'].includes(entete.statut)) erreurs.push(`statut « ${entete.statut} » : ouverte, ratifiee ou refusee`);
  if (entete.statut === 'ratifiee' && !chaine(entete.version, VERSION)) erreurs.push('version : la version du système qui porte la proposition ratifiée');
  if (entete.statut !== 'ratifiee' && entete.version !== undefined) erreurs.push('version : seulement pour une proposition ratifiée');
  if (entete.pr !== undefined && (!entier(entete.pr) || entete.statut === 'ouverte')) erreurs.push('pr : le numéro de la pull request qui a décidé de la proposition');
  return { entete, erreurs };
}

/** Propositions du dépôt, avec leur en-tête. */
export function lirePropositions(depot = RACINE) {
  const dossier = join(depot, PROPOSITIONS);
  const propositions = [];
  const erreurs = [];
  if (!existsSync(dossier)) return { propositions, erreurs };
  for (const nom of readdirSync(dossier).filter((n) => n.endsWith('.md') && n !== 'README.md').sort(parCodePoint)) {
    const { entete, erreurs: ecarts } = controlerProposition(lire(join(dossier, nom)));
    if (ecarts.length > 0) erreurs.push(...ecarts.map((e) => `${PROPOSITIONS}/${nom} : ${e}`));
    else propositions.push({ fichier: `${PROPOSITIONS}/${nom}`, entete });
  }
  return { propositions, erreurs };
}

function texteDeProposition(c, date) {
  const entete = [
    '---',
    `format: ${FORMAT_PROPOSITION}`,
    `date: ${date}`,
    `systeme: ${c.systeme}`,
    `versions: [${c.versions.join(', ')}]`,
    `sorte: ${c.sorte}`,
    `motif: ${c.motif}`,
    ...(PAR_REGLE.includes(c.sorte) ? [`invariant: ${c.invariant}`, `systemes: [${c.systemes.join(', ')}]`] : []),
    ...(c.profondeur ? [`profondeur: ${c.profondeur}`] : []),
    `instances: ${c.instances}`,
    `enveloppes: ${c.enveloppes}`,
    `references: [${c.references.join(', ')}]`,
    'statut: ouverte',
    '---',
  ];
  const sortes = {
    retour: () => `une proposition retenue par le développeur d'une instance, et qui vise la spécification${c.instances > 1 ? `, son motif relevé dans ${c.instances} instances` : ''}`,
    recurrence: () => `le même motif, à la même profondeur, relevé dans ${c.instances} instances`,
    invariant: () => `l'invariant \`${c.invariant}\`, que définit la spécification, cité par des écarts de ${pluriel(c.systemes.length, 'système')}, ${c.systemes.join(', ')}, dans ${pluriel(c.instances, 'instance')}`,
    'faux-refus': () => `la règle \`${c.invariant}\`, que définit la spécification, déclarée infondée par des faux refus de ${pluriel(c.systemes.length, 'système')}, ${c.systemes.join(', ')}, dans ${pluriel(c.instances, 'instance')} : une règle trop large`,
    valeur: () => `${c.enveloppes > 1 ? `${c.enveloppes} campagnes de mesure closes concluent` : 'une campagne de mesure close conclut'} sans effet observé de la méthode sur ${NOMS_INDICATEURS[c.motif]}, dans ${pluriel(c.instances, 'instance')}, à la version ${c.versions.join(', ')}`,
    signal: () => `${SIGNAUX[c.motif].nom} au-delà de son seuil, ${c.motif === 'signal-point-v2' ? 'la moitié au moins des décisions' : 'un délai médian d\'au moins 24 heures'}, sur au moins ${SEUIL_DECISIONS} décisions, dans ${pluriel(c.instances, 'instance')}`,
  };
  const sorte = sortes[c.sorte]();
  return `${entete.join('\n')}

# Proposition : ${c.sorte === 'invariant' ? c.invariant : c.sorte === 'faux-refus' ? `règle trop large, ${c.invariant}` : `${c.motif}${c.profondeur ? `, ${c.profondeur}` : ''}, ${c.systeme}`}

Proposée par l'observatoire le ${date} : ${sorte}. Elle ne s'applique pas d'elle-même : le développeur la relit, la complète et l'apporte au dépôt par une pull request, que la ratification décide.

## Ce qui change

À rédiger par le développeur : la règle de \`${c.systeme}\` à changer, et pourquoi. Aucune donnée d'une instance n'y entre ; les références de l'en-tête ne servent qu'à retrouver les enveloppes dans le magasin local.${c.sorte === 'valeur' ? ` La valeur annoncée de la méthode reste une hypothèse (\`orchestrateur-c7e:D7.INV-1\`) : ce qui change est la part de la méthode que la campagne n'a pas vue agir, ou rien, si la ratification refuse la proposition. Verdicts : ${c.verdicts.map((v) => `\`${v.reference}\`, ${v.verdict === 'contraire' ? 'effet contraire' : 'effet non observé'}, ${pluriel(v.paires ?? 0, 'paire')} évaluée${(v.paires ?? 0) > 1 ? 's' : ''}, méthode ${v.methode}`).join(' ; ')}.` : ''}${c.sorte === 'faux-refus' ? ' Une règle de sûreté ne s\'affaiblit jamais, et aucune entrée du noyau du socle de l\'acceptable ne se retire : ce qui change est une précision de la règle, ou de l\'entrée de constitution qui l\'applique, un chemin par un kit, ou rien, si la ratification refuse la proposition.' : ''}${c.sorte === 'signal' ? ` Le signal observe la clause de \`${SIGNAUX[c.motif].clause}\` (EVOLUTION.md, section 10.6), et se lit avec ${SIGNAUX[c.motif].lu}. Ce qui change peut être cette clause, que la pratique n'atteint que par une version d'Agent2Dev qui l'épingle, la présentation au point, ou rien, si la ratification refuse la proposition. Un seuil est une convention ratifiée : un signal au-delà ne dit pas que la méthode est en faute, et ne classe personne ; d'une seule instance, il dit la pratique d'un seul poste. Mesures : ${c.mesures.map((m) => `\`${m.instance}\`, ${c.motif === 'signal-point-v2' ? `${m.amendees} décisions amendées ou refusées sur ${m.decisions}` : `délai médian ${duree(m.mediane)} sur ${m.decisions} décisions`}`).join(' ; ')}.` : ''}

## Statut

La pull request de ratification inscrit dans l'en-tête \`statut: ratifiee\`, avec \`version\`, la version de \`${c.systeme}\` qui porte la proposition, et \`pr\`, son numéro ; ou \`statut: refusee\`, avec \`pr\`.
`;
}

const aujourdhui = () => new Date().toISOString().slice(0, 10);

/**
 * Écrit dans `observatoire/propositions/` une proposition par candidat nouveau (D4.INV-2) : une proposition
 * ouverte ou ratifiée ne se répète pas ; une proposition refusée ne revient qu'avec une instance nouvelle.
 */
export function proposer({ magasin = magasinParDefaut(), depot = RACINE, date = aujourdhui() } = {}) {
  if (!chaine(date, JOUR)) return { erreurs: [`date « ${date} » : AAAA-MM-JJ`], avertissements: [], ecrites: [], ignorees: [] };
  const c = confronter({ magasin, depot });
  const { propositions, erreurs } = lirePropositions(depot);
  if (erreurs.length > 0) return { erreurs: erreurs.map((e) => `proposition mal formée, ${e} : rien n'est écrit`), avertissements: c.avertissements, ecrites: [], ignorees: [] };
  const ecrites = [];
  const ignorees = [];
  for (const candidat of c.candidats) {
    const nom = `${candidat.systeme}, ${candidat.motif}${candidat.profondeur ? `, ${candidat.profondeur}` : ''}`;
    const cle = cleDeProposition(candidat.sorte, candidat.systeme, candidat.motif, candidat.profondeur);
    const memes = propositions.filter(({ entete: e }) => cleDeProposition(e.sorte, e.systeme, e.motif, e.profondeur) === cle);
    const ouverte = memes.find((p) => p.entete.statut === 'ouverte');
    const ratifiee = memes.find((p) => p.entete.statut === 'ratifiee');
    const refusees = memes.filter((p) => p.entete.statut === 'refusee');
    // Une refusée revient avec une instance nouvelle ; une proposition par valeur, avec une campagne nouvelle, son
    // verdict absent des références de la refusée : une instance suffit à la proposer.
    const parCampagneNouvelle = candidat.sorte === 'valeur';
    const refuseesDe = new Set(refusees.flatMap((p) => p.entete.references.map((r) => (parCampagneNouvelle ? r : r.split(':')[0]))));
    const nouvelles = new Set(candidat.references.map((r) => (parCampagneNouvelle ? r : r.split(':')[0])).filter((i) => !refuseesDe.has(i)));
    if (ouverte) ignorees.push({ candidat: nom, raison: `déjà proposée, ouverte : ${ouverte.fichier}` });
    else if (ratifiee) ignorees.push({ candidat: nom, raison: `déjà ratifiée, en ${ratifiee.entete.version} : ${ratifiee.fichier}` });
    else if (refusees.length > 0 && nouvelles.size === 0) ignorees.push({ candidat: nom, raison: `refusée, sans ${parCampagneNouvelle ? 'campagne' : 'instance'} nouvelle : ${refusees.at(-1).fichier}` });
    else {
      const fichier = `${PROPOSITIONS}/${date}-${candidat.systeme}-${candidat.motif}${candidat.profondeur ? `-${candidat.profondeur}` : ''}.md`;
      if (existsSync(join(depot, fichier))) {
        ignorees.push({ candidat: nom, raison: `déjà écrite : ${fichier}` });
        continue;
      }
      mkdirSync(join(depot, PROPOSITIONS), { recursive: true });
      writeFileSync(join(depot, fichier), texteDeProposition(candidat, date));
      ecrites.push(fichier);
    }
  }
  return { erreurs: c.erreurs, avertissements: c.avertissements, ecrites, ignorees };
}

// ---- D5 : suivi ----

/**
 * Effet d'une proposition par signal ratifiée en version V d'Agent2Dev (D5.INV-3) : le signal recalculé sur les
 * décisions d'Agent2Dev de toutes les instances, prises aux versions antérieures à V, puis à V et après ; observé
 * s'il repasse sous son seuil après V, non observé sinon ; indécidable sous vingt décisions de part et d'autre.
 */
function effetDeSignal(parInstance, brutes, e) {
  const [avant, apres] = [[], []];
  for (const [instance, xs] of parInstance) {
    for (const d of decisionsAuxPoints(xs, indexer(brutes.get(instance)))) (comparerVersions(d.version, e.version) < 0 ? avant : apres).push(d);
  }
  const [a, b] = [mesurerSignal(e.motif, avant), mesurerSignal(e.motif, apres)];
  const effet = a.decisions >= SEUIL_DECISIONS && b.decisions >= SEUIL_DECISIONS ? (b.atteint ? 'non-observe' : 'observe') : 'indecidable';
  return { avant: sansRetenues(a), apres: sansRetenues(b), effet };
}

/**
 * Effet d'une proposition par valeur ratifiée en version V (D5.INV-2) : le premier verdict décisif, au moins dix
 * paires évaluées, de son indicateur, d'une campagne close sur une version de la méthode égale ou postérieure à V,
 * dans l'ordre des dates de verdict, puis des instances ; observé s'il l'est, non observé s'il est non observé ou
 * contraire ; indécidable tant qu'aucun ne l'est.
 */
function effetDeValeur(parInstance, e) {
  const decisifs = [...parInstance]
    .flatMap(([instance, xs]) => xs.filter((x) => estVerdict(x) && x.motif === e.motif && x.nature !== 'indecidable' && comparerVersions(x.systeme.version, e.version) >= 0).map((x) => ({ instance, x })))
    .sort((a, b) => parCodePoint(a.x.date, b.x.date) || parCodePoint(a.instance, b.instance) || a.x.numero - b.x.numero);
  const premier = decisifs[0];
  if (!premier) return { effet: 'indecidable', campagne: null };
  return {
    effet: premier.x.nature === 'observe' ? 'observe' : 'non-observe',
    campagne: { reference: `${court(premier.instance)}:${premier.x.numero}`, verdict: premier.x.nature, paires: premier.x.mesure?.valeur ?? null, methode: premier.x.systeme.version },
  };
}

/**
 * Statut de chaque proposition ; pour une ratifiée, part du motif dans les enveloppes du système avant et
 * après la version qui la porte : effet observé, non observé, ou indécidable sous le seuil d'enveloppes.
 */
export function suivre({ magasin = magasinParDefaut(), depot = RACINE } = {}) {
  const r = relever({ magasin });
  if (r.altere || !magasin) return { erreurs: r.erreurs, avertissements: [], suivis: [] };
  const { parInstance, toutes: brutes } = chargerMagasin(magasin, depot);
  const { propositions, erreurs } = lirePropositions(depot);
  const toutes = [...parInstance.values()].flat();
  // Réponses à un refus, désignées par leur instance, leur système et leur numéro : elles ne comptent pas parmi les
  // écarts d'un invariant, et seuls les faux refus comptent pour une règle trop large.
  const reponses = new Set();
  for (const [instance, xs] of parInstance) {
    const index = indexer(brutes.get(instance));
    for (const x of xs) if (repondAUnRefus(x, index)) reponses.add(x);
  }
  const suivis = propositions.map(({ fichier, entete: e }) => {
    const base = { fichier, systeme: e.systeme, motif: e.motif, profondeur: e.profondeur ?? null, sorte: e.sorte, ...(e.invariant ? { invariant: e.invariant } : {}), statut: e.statut };
    if (e.statut !== 'ratifiee') return { ...base, effet: null };
    if (e.sorte === 'valeur') return { ...base, version: e.version, ...effetDeValeur(parInstance, e) };
    if (e.sorte === 'signal') return { ...base, version: e.version, ...effetDeSignal(parInstance, brutes, e) };
    const xs = toutes.filter((x) => x.systeme.nom === e.systeme);
    // Pour une proposition par invariant, le motif est celui des écarts qui citent l'invariant, dans les enveloppes
    // de la spécification qui le définit ; pour une règle trop large, celui des faux refus qui la citent : indécidable
    // si la spécification n'exporte pas, comme le socle de l'acceptable.
    const duMotif = {
      invariant: (x) => TYPES_ECART.includes(x.type) && !reponses.has(x) && x.invariant === e.invariant,
      'faux-refus': (x) => x.type === 'decision' && x.decision?.valeur === 'refusee' && reponses.has(x) && x.invariant === e.invariant,
    }[e.sorte] ?? ((x) => estSignal(x) && x.motif === e.motif && x.profondeur === e.profondeur);
    const compter = (ys) => ({ motif: ys.filter(duMotif).length, enveloppes: ys.length });
    const avant = compter(xs.filter((x) => comparerVersions(x.systeme.version, e.version) < 0));
    const apres = compter(xs.filter((x) => comparerVersions(x.systeme.version, e.version) >= 0));
    let effet = 'indecidable';
    if (avant.enveloppes >= SEUIL_ENVELOPPES && apres.enveloppes >= SEUIL_ENVELOPPES) {
      effet = apres.motif / apres.enveloppes < avant.motif / avant.enveloppes ? 'observe' : 'non-observe';
    }
    return { ...base, version: e.version, avant, apres, effet };
  });
  return { erreurs: [...r.erreurs, ...erreurs.map((x) => `proposition mal formée, ${x}`)], avertissements: r.avertissements, suivis };
}

// ---- D11 : examens indépendants ----

const CLES_EXAMEN = ['format', 'date', 'objet', 'systeme', 'version', 'examinateur', 'modele', 'avis'];
const AVIS = ['favorable', 'reserve', 'defavorable'];
const MODELE = /^[a-z0-9][a-z0-9.-]*$/;
const REPONSE = '## Réponse à l\'examen';

/**
 * En-tête d'un examen et ses écarts au format `observatoire.examen/1` (D11.INV-2) : date, objet, pour une
 * spécification son nom et sa version, pour une constitution son système et sa version, pour le contrat d'évolution
 * sa seule version, l'examinateur, un rôle, son modèle déclaré, son avis ; un corps qui commence par `## Avis`.
 * `nom` : le nom du fichier, qui dit ce que l'examen vise.
 */
export function controlerExamen(texte, nom) {
  const lignes = texte.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n');
  if (lignes[0] !== '---') return { entete: null, erreurs: ['en-tête absent : l\'examen commence par ---'] };
  const fin = lignes.indexOf('---', 1);
  if (fin === -1) return { entete: null, erreurs: ['en-tête non fermé par ---'] };
  const entete = {};
  const erreurs = [];
  for (const ligne of lignes.slice(1, fin)) {
    const m = /^([a-z]+): (.+)$/.exec(ligne);
    if (!m) {
      erreurs.push(`ligne d'en-tête mal formée : « ${ligne} »`);
      continue;
    }
    const [, cle, valeur] = m;
    if (!CLES_EXAMEN.includes(cle)) erreurs.push(`clé inconnue ${cle}`);
    if (cle in entete) erreurs.push(`clé répétée ${cle}`);
    entete[cle] = valeur;
  }
  for (const k of ['format', 'date', 'objet', 'examinateur', 'modele', 'avis']) if (!(k in entete)) erreurs.push(`clé requise absente ${k}`);
  if (erreurs.length > 0) return { entete, erreurs };
  if (entete.format !== FORMAT_EXAMEN) erreurs.push(`format « ${entete.format} », attendu ${FORMAT_EXAMEN}`);
  if (!JOUR.test(entete.date)) erreurs.push(`date « ${entete.date} » : AAAA-MM-JJ`);
  if (entete.objet === 'specification' || entete.objet === 'constitution') {
    // Une spécification du dépôt et sa version ; ou, dans une instance, un système du binôme et la version de sa constitution.
    if (!chaine(entete.systeme, NOM)) erreurs.push(`systeme « ${entete.systeme} » : le nom d'une spécification`);
    if (!chaine(entete.version, VERSION)) erreurs.push(`version « ${entete.version} » : la version qui porte le relâchement`);
    const attendu = entete.objet === 'constitution' ? `${entete.version}.md` : `${entete.systeme}-${entete.version}.md`;
    if (erreurs.length === 0 && nom !== attendu) erreurs.push(`nom du fichier : ${attendu}, ${entete.objet === 'constitution' ? 'la version de la constitution' : 'celui de la spécification et de sa version'}`);
  } else if (entete.objet === 'evolution') {
    // Le contrat d'évolution, EVOLUTION.md, et la version qui le relâche (D13.INV-5).
    if (entete.systeme !== undefined) erreurs.push('systeme : absent de l\'examen du contrat d\'évolution, qui ne porte que sa version');
    if (!chaine(entete.version, VERSION)) erreurs.push(`version « ${entete.version} » : la version du contrat qui le relâche`);
    if (erreurs.length === 0 && nom !== `evolution-${entete.version}.md`) erreurs.push(`nom du fichier : evolution-${entete.version}.md, la version du contrat`);
  } else if (entete.objet === 'proposition') {
    if (entete.systeme !== undefined || entete.version !== undefined) erreurs.push('systeme, version : seulement pour l\'examen d\'une spécification, d\'une constitution ou du contrat ; celui d\'une proposition porte son nom');
  } else erreurs.push(`objet « ${entete.objet} » : proposition, specification, constitution ou evolution`);
  if (entete.examinateur !== 'observateur-externe') erreurs.push(`examinateur « ${entete.examinateur} » : le rôle observateur-externe`);
  if (!MODELE.test(entete.modele)) erreurs.push(`modele « ${entete.modele} » : le modèle de l'examinateur, en minuscules, chiffres, points et tirets`);
  if (!AVIS.includes(entete.avis)) erreurs.push(`avis « ${entete.avis} » : favorable, reserve ou defavorable`);
  const corps = lignes.slice(fin + 1).filter((l) => l.trim() !== '');
  if (corps[0] !== '## Avis' || corps.length < 2) erreurs.push('corps : ## Avis, puis les points de l\'examinateur');
  return { entete, erreurs };
}

/** Examens du dépôt, avec leur en-tête ; l'examen d'une proposition en porte le nom, et la proposition existe. */
export function lireExamens(depot = RACINE) {
  const dossier = join(depot, EXAMENS);
  const examens = [];
  const erreurs = [];
  if (!existsSync(dossier)) return { examens, erreurs };
  for (const nom of readdirSync(dossier).filter((n) => n.endsWith('.md') && n !== 'README.md').sort(parCodePoint)) {
    const { entete, erreurs: ecarts } = controlerExamen(lire(join(dossier, nom)), nom);
    if (ecarts.length === 0 && entete.objet === 'constitution') ecarts.push('l\'examen d\'une constitution vit dans son instance, constitution/examens/, non dans le dépôt');
    if (ecarts.length === 0 && entete.objet === 'proposition' && !existsSync(join(depot, PROPOSITIONS, nom))) ecarts.push(`aucune proposition ${PROPOSITIONS}/${nom} à examiner`);
    if (ecarts.length > 0) erreurs.push(...ecarts.map((e) => `${EXAMENS}/${nom} : ${e}`));
    else examens.push({ fichier: `${EXAMENS}/${nom}`, nom, entete });
  }
  return { examens, erreurs };
}

/**
 * Ratifications des propositions (D11.INV-1) : une proposition ratifiée a son examen, du même nom, qui vise une
 * proposition ; contre un avis défavorable, son corps y répond sous « ## Réponse à l'examen ». Une proposition
 * ouverte ou refusée n'en demande pas.
 */
export function controlerRatifications(depot = RACINE) {
  const { examens } = lireExamens(depot);
  const parNom = new Map(examens.map((e) => [e.nom, e]));
  const erreurs = [];
  for (const { fichier, entete } of lirePropositions(depot).propositions) {
    if (entete.statut !== 'ratifiee') continue;
    const nom = basename(fichier);
    const examen = parNom.get(nom);
    if (!examen) {
      if (!existsSync(join(depot, EXAMENS, nom))) erreurs.push(`${fichier} : ratifiée sans examen, ${EXAMENS}/${nom} attendu (D11.INV-1)`);
      continue;
    }
    if (examen.entete.objet !== 'proposition') erreurs.push(`${fichier} : son examen, ${examen.fichier}, ne vise pas une proposition`);
    else if (examen.entete.avis === 'defavorable' && !lire(join(depot, fichier)).split('\n').includes(REPONSE)) {
      erreurs.push(`${fichier} : ratifiée contre un avis défavorable, sans « ${REPONSE} » dans son corps`);
    }
  }
  return { erreurs };
}

/** Écarts du magasin, des propositions, des examens et des ratifications du dépôt. */
export function verifier({ magasin = magasinParDefaut(), depot = RACINE } = {}) {
  return [...verifierMagasin(magasin), ...lirePropositions(depot).erreurs, ...lireExamens(depot).erreurs, ...controlerRatifications(depot).erreurs];
}

// ---- Ligne de commande ----

// ---- D13 : le dépôt observé ----

const FUSION_PR = /^Merge pull request #(\d+) from [^/\s]+\/(\S+)$/;
const COMMIT = /^[0-9a-f]{7,40}$/;
const CONSIGNATION = /^docs\/ratification-(\d+)$/;
const RATIFIEES = /^- Décisions ratifiées \(pull request n° (\d+)\) : (.*)$/;
const NOMBRES = {
  un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10, onze: 11, douze: 12, treize: 13,
  quatorze: 14, quinze: 15, seize: 16, 'dix-sept': 17, 'dix-huit': 18, 'dix-neuf': 19, vingt: 20,
};
const enUtc = (date) => new Date(date).toISOString().replace(/\.\d{3}Z$/, 'Z');
const secondes = (avant, apres) => Math.round((Date.parse(apres) - Date.parse(avant)) / 1000);
/**
 * Points hors plan qu'une ligne « Décisions ratifiées » du CHANGELOG dit ratifiés : « les huit points au-delà du
 * plan », « les quatre précisions … », « le point … », « aucun point … ». `null` quand elle ne dit pas son nombre :
 * il ne se devine pas (D13.INV-2).
 */
export function pointsHorsPlan(texte) {
  if (/^aucun(?:e)? (?:point|précision)\b/.test(texte)) return 0;
  if (/^(?:le|son|la|sa) (?:point|précision)\b/.test(texte)) return 1;
  const m = /^(?:les|ses) ([a-z-]+|\d+) (?:points|précisions)\b/.exec(texte);
  if (!m) return null;
  return /^\d+$/.test(m[1]) ? Number(m[1]) : NOMBRES[m[1]] ?? null;
}

/**
 * Le dépôt observé (D13) : sa gouvernance lue dans son historique Git et son CHANGELOG, hors ligne, sans jeton.
 * Pour chaque pull request fusionnée par merge commit sur la branche courante, en premier parent : le délai du
 * plus ancien de ses commits à sa fusion, ses reprises, commits au-delà du premier, les points hors plan que sa
 * ligne « Décisions ratifiées » du CHANGELOG dit ratifiés, et le délai de sa consignation, pull request de branche
 * `docs/ratification-<n>`, qui compte pour la n° n et non comme une de plus (D13.INV-2). Une autre fusion, un
 * commit direct ou une fusion sans commit propre ne se comptent pas. Des comptes, médiane et maximum, recalculés à
 * chaque appel ; rien n'est écrit ni proposé (D13.INV-1). Les refus de la CI ne laissent pas de trace dans
 * l'historique : ils se lisent dans l'export des contrôles de la CI, s'il existe, et sans lui se déclarent non
 * mesurés (D13.INV-3, D13.INV-6). `jusqua`, un commit : l'historique jusqu'à lui, et son CHANGELOG et son export à
 * lui, tels qu'ils étaient, sans l'arbre de travail : les comptes qu'un plan cite (D13.INV-4).
 */
export function observerDepot({ depot = RACINE, depuis, jusqua } = {}) {
  if (depuis !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(depuis)) return { erreurs: [`date « ${depuis} » : AAAA-MM-JJ attendu`] };
  if (jusqua !== undefined && !COMMIT.test(jusqua)) return { erreurs: [`commit « ${jusqua} » : son empreinte, de 7 à 40 chiffres hexadécimaux`] };
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  const avertissements = [];
  let fusions;
  let tete = 'HEAD';
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') avertissements.push('clone superficiel : l\'historique est tronqué, ses comptes aussi');
  } catch {
    return { erreurs: [`historique Git illisible dans ${depot} : un clone du dépôt est attendu`] };
  }
  if (jusqua !== undefined) {
    try {
      tete = git('rev-parse', '--verify', '--quiet', `${jusqua}^{commit}`).trim();
    } catch {
      return { erreurs: [`commit ${jusqua} introuvable dans l'historique de ${depot}`] };
    }
  }
  try {
    fusions = git('log', '--first-parent', '--merges', '--format=%H%x09%P%x09%cI%x09%s', tete).split('\n').filter(Boolean).flatMap((ligne) => {
      const [, parents, date, sujet] = ligne.split('\t');
      const m = FUSION_PR.exec(sujet ?? '');
      const [p1, p2] = (parents ?? '').split(' ');
      if (!m || !p2) return [];
      const dates = git('log', '--format=%cI', `${p1}..${p2}`).split('\n').filter(Boolean).map((d) => Date.parse(d));
      if (dates.length === 0) return [];
      return [{ pr: Number(m[1]), branche: m[2], fusion: enUtc(date), premier: enUtc(Math.min(...dates)), commits: dates.length, commit: ligne.split('\t')[0], parent: p1 }];
    });
  } catch {
    return { erreurs: [`historique Git illisible dans ${depot} : un clone du dépôt est attendu`] };
  }
  // Les lignes « Décisions ratifiées » : la première d'une pull request compte, le CHANGELOG allant du plus récent au plus ancien.
  // Jusqu'à un commit, son CHANGELOG à lui, tel qu'il était (D13.INV-4).
  const changelog = join(depot, 'CHANGELOG.md');
  let texteChangelog = null;
  if (jusqua === undefined) texteChangelog = existsSync(changelog) ? lire(changelog) : null;
  else {
    try {
      texteChangelog = git('show', `${tete}:CHANGELOG.md`).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    } catch {
      texteChangelog = null;
    }
  }
  // L'export des contrôles de la CI, au commit lu ou dans l'arbre de travail, s'il existe (D13.INV-6).
  let texteCi = null;
  if (jusqua === undefined) texteCi = existsSync(join(depot, ...CI.split('/'))) ? readFileSync(join(depot, ...CI.split('/')), 'utf8') : null;
  else {
    try {
      texteCi = git('show', `${tete}:${CI}`);
    } catch {
      texteCi = null;
    }
  }
  let exportCi = null;
  if (texteCi !== null) {
    const lu = lireExportCi(texteCi);
    if (lu.erreurs.length > 0) return { erreurs: lu.erreurs };
    exportCi = lu.export;
  }
  const lignes = new Map();
  if (texteChangelog !== null) for (const l of texteChangelog.split('\n')) {
    const m = RATIFIEES.exec(l);
    if (m && !lignes.has(Number(m[1]))) lignes.set(Number(m[1]), m[2]);
  }
  const consignations = new Map();
  for (const f of fusions) {
    const c = CONSIGNATION.exec(f.branche);
    if (c && !consignations.has(Number(c[1]))) consignations.set(Number(c[1]), f);
  }
  const toutes = fusions
    .filter((f) => !CONSIGNATION.test(f.branche))
    .sort((a, b) => (a.fusion < b.fusion ? -1 : a.fusion > b.fusion ? 1 : a.pr - b.pr))
    .map((f) => {
      const c = consignations.get(f.pr);
      return {
        pr: f.pr, branche: f.branche, fusion: f.fusion, commits: f.commits, reprises: f.commits - 1, delai: secondes(f.premier, f.fusion),
        consignation: c ? { pr: c.pr, fusion: c.fusion, delai: secondes(f.fusion, c.fusion) } : null,
        horsPlan: lignes.has(f.pr) ? pointsHorsPlan(lignes.get(f.pr)) : null,
        ratifiee: lignes.has(f.pr),
      };
    });
  // En attente : fusionnée après la dernière pull request consignée, sans consignation ; rien, si le dépôt ne consigne pas.
  const derniere = toutes.filter((x) => x.consignation).at(-1);
  const dedans = (x) => depuis === undefined || x.fusion.slice(0, 10) >= depuis;
  const pullRequests = toutes.filter(dedans);
  const delais = pullRequests.map((x) => x.delai);
  const consignees = pullRequests.filter((x) => x.consignation);
  const lisibles = pullRequests.filter((x) => x.horsPlan !== null);
  // Le débit des jalons (D13.INV-9) : dès qu'une section déclare ses points hors plan, les pull requests de jalon
  // déclarées et consignées, au-delà du plafond, par leurs points ratifiés ou leurs lignes relisibles ; sinon rien.
  let plafond = null;
  const declarees = texteChangelog === null ? [] : sectionsDuChangelog(texteChangelog).filter((s) => s.declarations.length > 0);
  if (declarees.length > 0) {
    plafond = { declarees: 0, auDela: [] };
    const parPr = new Map(pullRequests.map((x) => [x.pr, x]));
    const fusionDe = new Map(fusions.filter((f) => !CONSIGNATION.test(f.branche)).map((f) => [f.pr, f]));
    for (const s of declarees) for (const c of s.consignations) {
      const x = parPr.get(c.pr);
      const f = fusionDe.get(c.pr);
      if (!x || !f) continue;
      plafond.declarees++;
      const points = c.points ?? nombreDeclare(s.declarations[0][1]);
      let lignesPr;
      try {
        lignesPr = lignesRelisibles(git('diff', '--numstat', '-M', f.parent, f.commit));
      } catch {
        return { erreurs: [`historique Git illisible dans ${depot} : la fusion de la pull request n° ${c.pr} ne se relit pas`] };
      }
      if ((points ?? 0) > PLAFOND.points || lignesPr > PLAFOND.lignes) plafond.auDela.push({ pr: c.pr, points, lignes: lignesPr, revise: s.revise });
    }
    plafond.auDela.sort((a, b) => a.pr - b.pr);
  }
  // Les correctifs de références (D13.INV-10) : dès qu'une section en nomme, leur nombre et celui des sections ; sinon rien.
  const nommees = texteChangelog === null ? [] : sectionsDuChangelog(texteChangelog).filter((s) => s.cascades.length > 0);
  const cascades = nommees.length > 0 ? { versions: nommees.reduce((n, s) => n + (versionsNommees(s.cascades[0])?.length ?? 0), 0), sections: nommees.length } : null;
  return {
    erreurs: [],
    avertissements,
    depuis: depuis ?? null,
    jusqua: jusqua === undefined ? null : tete.slice(0, 7),
    pullRequests,
    resume: {
      pullRequests: pullRequests.length,
      delai: { mediane: mediane(delais), maximum: delais.length > 0 ? Math.max(...delais) : null },
      reprises: { pullRequests: pullRequests.filter((x) => x.reprises > 0).length, commits: pullRequests.reduce((s, x) => s + x.reprises, 0) },
      horsPlan: { points: lisibles.reduce((s, x) => s + x.horsPlan, 0), mediane: mediane(lisibles.map((x) => x.horsPlan)), lisibles: lisibles.length, lignes: pullRequests.filter((x) => x.ratifiee).length },
      consignation: {
        nombre: consignees.length,
        mediane: mediane(consignees.map((x) => x.consignation.delai)),
        maximum: consignees.length > 0 ? Math.max(...consignees.map((x) => x.consignation.delai)) : null,
        enAttente: derniere ? toutes.filter((x) => !x.consignation && x.fusion > derniere.fusion && dedans(x)).map((x) => x.pr) : [],
      },
      refusCi: exportCi === null ? 'non mesurés' : mesurerCi(exportCi, new Set(fusions.filter(dedans).map((f) => f.pr))),
      ...(plafond ? { plafond } : {}),
      ...(cascades ? { cascades } : {}),
    },
  };
}

/**
 * Les comptes du dépôt en une ligne, celle qu'un plan cite au CHANGELOG (D13.INV-4) : pull requests et délai, reprises,
 * points hors plan et lignes lues, consignations et délai, celles qui attendent leur consignation.
 */
export function ligneDesComptes(x) {
  const h = (s) => (s === null ? '—' : duree(s));
  return [
    `${accord(x.pullRequests, 'pull request', 'pull requests')}, délai médian ${h(x.delai.mediane)}, maximum ${h(x.delai.maximum)}`,
    `${accord(x.reprises.pullRequests, 'reprise', 'reprises')}, ${accord(x.reprises.commits, 'commit de plus', 'commits de plus')}`,
    `${accord(x.horsPlan.points, 'point hors plan', 'points hors plan')}${x.horsPlan.mediane === null ? '' : `, médiane ${x.horsPlan.mediane}`}, lus sur ${x.horsPlan.lisibles} des ${accord(x.horsPlan.lignes, 'ligne', 'lignes')}`,
    `${accord(x.consignation.nombre, 'consignation', 'consignations')}, délai médian ${h(x.consignation.mediane)}, maximum ${h(x.consignation.maximum)}`,
    `en attente : ${x.consignation.enAttente.length > 0 ? x.consignation.enAttente.map((n) => `n° ${n}`).join(', ') : 'aucune'}`,
    // Depuis 1.11.0 (D13.INV-6) : les refus de la CI, quand l'export existe au commit lu ; sinon la ligne ne change pas.
    ...(typeof x.refusCi === 'object' ? [segmentCi(x.refusCi)] : []),
    // Depuis 1.17.0 (D13.INV-9) : le plafond, dès qu'une section déclare ses points hors plan ; sinon la ligne ne change pas.
    ...(x.plafond ? [segmentPlafond(x.plafond)] : []),
    // Depuis 1.18.0 (D13.INV-10) : les correctifs de références, dès qu'une section en nomme ; sinon la ligne ne change pas.
    ...(x.cascades ? [`correctifs de références : ${x.cascades.versions}`] : []),
  ].join(' ; ');
}

/** Le segment du plafond dans la ligne des comptes : les pull requests de jalon au-delà, ou aucune. */
const segmentPlafond = (p) => `au-delà du plafond : ${p.auDela.length > 0 ? p.auDela.map((x) => `n° ${x.pr}${x.revise ? ' (plan révisé)' : ''}`).join(', ') : 'aucune'}`;

/** Le segment des refus de la CI dans la ligne des comptes. */
const segmentCi = (c) => `${accord(c.commits.refuses, 'commit refusé', 'commits refusés')} sur ${c.commits.controles} contrôlé${c.commits.controles > 1 ? 's' : ''}, dans ${c.refusees.length} des ${accord(c.pullRequests, 'pull request relevée', 'pull requests relevées')} ; fusion malgré un refus : ${c.fusionsMalgreRefus.length > 0 ? c.fusionsMalgreRefus.map((n) => `n° ${n}`).join(', ') : 'aucune'}`;

const SECTION_CHANGELOG = /^### (\d{4}-\d{2}-\d{2}) : /;
const PLAN_RATIFIE = /^- Décisions ratifiées avant la rédaction \(plan du jalon /;
const COMPTES_DU_PLAN = /^- Comptes lus avant le plan \(commit `([^`]*)`\) : (.*)$/;

// ---- D13.INV-9 : le débit des jalons ----

/** Le plafond d'une pull request de jalon (EVOLUTION.md, EV37) : ses points hors plan et ses lignes relisibles. */
export const PLAFOND = Object.freeze({ points: 10, lignes: 2000 });
const POINTS_DECLARES = /^- Points hors plan : ([a-z-]+|\d+)\b/;
const PLAN_REVISE = /^- Plan révisé avant la fusion : \S/;
// Les fichiers qui ne se relisent pas : générés ou archivés, l'export de la CI, le glossaire.
const NON_RELISIBLE = /(?:^|\/)(?:transmissions|archives)\/|^glossaire\.md$|^observatoire\/ci\/controles\.json$/;

/** Le nombre d'une ligne « Points hors plan », en lettres ou en chiffres ; `null` s'il ne se lit pas. */
export const nombreDeclare = (mot) => (/^\d+$/.test(mot) ? Number(mot) : mot === 'aucun' ? 0 : NOMBRES[mot] ?? null);

/**
 * Les lignes relisibles d'un diff, tel que l'écrit `git diff --numstat` : ses lignes ajoutées et retirées, hors des
 * fichiers dont un chemin passe par `transmissions/` ou `archives/`, de `glossaire.md`, de l'export de la CI et des
 * fichiers binaires (D13.INV-9).
 */
export function lignesRelisibles(numstat) {
  let n = 0;
  for (const l of numstat.split('\n')) {
    const [ajoutees, retirees, chemin] = l.split('\t');
    if (chemin === undefined || ajoutees === '-' || NON_RELISIBLE.test(chemin)) continue;
    n += Number(ajoutees) + Number(retirees);
  }
  return n;
}

/**
 * Les sections datées du CHANGELOG, « ### AAAA-MM-JJ : … », et ce qu'elles consignent : plans ratifiés, points hors
 * plan déclarés, plan révisé avant la fusion, consignations et le nombre de points qu'elles ratifient.
 */
function sectionsDuChangelog(texte) {
  const sections = [];
  let courante = null;
  for (const l of texte.split('\n')) {
    if (/^## /.test(l)) {
      courante = null;
      continue;
    }
    if (SECTION_CHANGELOG.test(l)) {
      courante = { titre: l.slice(4), lignes: [] };
      sections.push(courante);
    } else if (courante) courante.lignes.push(l);
  }
  return sections.map((s) => ({
    titre: s.titre,
    plans: s.lignes.filter((l) => PLAN_RATIFIE.test(l)),
    declarations: s.lignes.map((l) => POINTS_DECLARES.exec(l)).filter(Boolean),
    revise: s.lignes.some((l) => PLAN_REVISE.test(l)),
    consignations: s.lignes.map((l) => RATIFIEES.exec(l)).filter(Boolean).map((m) => ({ pr: Number(m[1]), points: pointsHorsPlan(m[2]) })),
    cascades: s.lignes.map((l) => CASCADE.exec(l)).filter(Boolean).map((m) => m[1]),
  }));
}

/**
 * Le débit des jalons dans le CHANGELOG (D13.INV-9 ; EVOLUTION.md, EV37) : une section qui déclare ses points hors
 * plan, « Points hors plan : N », consigne un plan ratifié et les déclare une fois, d'un nombre lisible ; sa
 * consignation, dès qu'elle existe, en ratifie le même nombre, qu'elle dit.
 */
export function controlerPlafonds({ depot = RACINE } = {}) {
  const chemin = join(depot, 'CHANGELOG.md');
  if (!existsSync(chemin)) return { erreurs: [], declarees: 0 };
  const erreurs = [];
  let declarees = 0;
  for (const s of sectionsDuChangelog(lire(chemin))) {
    if (s.declarations.length === 0) continue;
    declarees++;
    const ou = `CHANGELOG, « ${s.titre} »`;
    if (s.plans.length === 0) erreurs.push(`${ou} : des points hors plan déclarés, sans plan ratifié dans la section`);
    if (s.declarations.length > 1) erreurs.push(`${ou} : ${s.declarations.length} lignes « Points hors plan », une seule attendue`);
    const n = nombreDeclare(s.declarations[0][1]);
    if (n === null) {
      erreurs.push(`${ou} : « Points hors plan : ${s.declarations[0][1]} », un nombre en lettres ou en chiffres attendu`);
      continue;
    }
    for (const c of s.consignations) {
      if (c.points !== n) erreurs.push(`${ou} : la consignation de la pull request n° ${c.pr} ${c.points === null ? 'ne dit pas le nombre des points qu\'elle ratifie' : `ratifie ${accord(c.points, 'point hors plan', 'points hors plan')}`}, la section en déclare ${n} (EVOLUTION.md, EV37)`);
    }
  }
  return { erreurs, declarees };
}

/**
 * Une pull request contre sa base (D13.INV-9 ; EVOLUTION.md, EV37), telle que sa CI la donne au vérificateur. Elle
 * est de jalon quand les lignes qu'elle ajoute au CHANGELOG portent un plan ratifié : sa section déclare alors ses
 * points hors plan, et ses lignes relisibles se comptent dans son diff, du point où elle quitte sa base à sa tête,
 * HEAD ; au-delà du plafond, la section porte un plan révisé avant la fusion. Les commits seuls comptent, pas l'arbre
 * de travail.
 */
export function controlerPullRequest({ depot = RACINE, base } = {}) {
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  if (typeof base !== 'string' || !/^[\w./-]+$/.test(base) || base.startsWith('-')) return { erreurs: [`base « ${base} » : une révision attendue, comme origin/main ou une empreinte`], bilan: null };
  let depart;
  try {
    depart = git('merge-base', base, 'HEAD').trim();
  } catch {
    return { erreurs: [`base ${base} : introuvable, ou sans ancêtre commun avec HEAD ; l'historique entier est attendu`], bilan: null };
  }
  const journal = (revision) => {
    try {
      return git('show', `${revision}:CHANGELOG.md`).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
    } catch {
      return '';
    }
  };
  const avant = new Set(journal(depart).split('\n').filter((l) => PLAN_RATIFIE.test(l)));
  const jalons = sectionsDuChangelog(journal('HEAD')).filter((s) => s.plans.some((l) => !avant.has(l)));
  const bilan = { base: depart.slice(0, 7), jalons: jalons.map((s) => s.titre), points: null, lignes: lignesRelisibles(git('diff', '--numstat', '-M', depart, 'HEAD')), revise: jalons.some((s) => s.revise) };
  if (jalons.length === 0) return { erreurs: [], bilan };
  const erreurs = [];
  bilan.points = 0;
  for (const s of jalons) {
    const n = s.declarations.length === 1 ? nombreDeclare(s.declarations[0][1]) : null;
    if (n !== null) bilan.points += n;
    else erreurs.push(`CHANGELOG, « ${s.titre} » : une pull request de jalon déclare ses points hors plan, une ligne « - Points hors plan : N », d'un nombre en lettres ou en chiffres (EVOLUTION.md, EV37)`);
  }
  if ((bilan.points > PLAFOND.points || bilan.lignes > PLAFOND.lignes) && !bilan.revise) {
    erreurs.push(`pull request de jalon au-delà du plafond, ${accord(bilan.points, 'point hors plan', 'points hors plan')} et ${accord(bilan.lignes, 'ligne relisible', 'lignes relisibles')} pour ${PLAFOND.points} et ${PLAFOND.lignes} au plus : la scinder, ou réviser son plan avant la fusion, une ligne « - Plan révisé avant la fusion : … » dans sa section (EVOLUTION.md, EV37)`);
  }
  return { erreurs, bilan };
}

// ---- D13.INV-10 : les correctifs de références ----

/** Une entrée de journal qui commence ainsi est celle d'un correctif de références (EVOLUTION.md, EV38). */
const CORRECTIF_DE_REFERENCES = /^correctif de références\b/;
const CASCADE = /^- Cascade : (.*)$/;
const VERSION_NOMMEE = /^([a-z0-9][a-z0-9-]*) (\d+\.\d+\.\d+)$/;
// Ce qui peut changer dans une ligne d'un correctif de références : une version, ou une empreinte sha256.
const JETON = /(\b\d+\.\d+\.\d+\b|\b[0-9a-f]{64}\b)/;
const SHA256 = /^[0-9a-f]{64}$/;

/**
 * Les versions qu'une ligne « - Cascade : » nomme, « skill X.Y.Z » séparés par des virgules, un point final
 * permis ; `null` si l'une ne se lit pas.
 */
export function versionsNommees(texte) {
  const lues = texte.trim().replace(/\.$/, '').split(/,\s*/).map((x) => VERSION_NOMMEE.exec(x.trim()));
  return lues.every(Boolean) ? lues.map((m) => ({ nom: m[1], version: m[2] })) : null;
}

/** Le texte de l'entrée de journal d'une version, après sa date ; `null` si le journal n'en a pas. */
const entreeDeJournal = (texte, version) => new RegExp(`^\\*\\*${version.replace(/\./g, '\\.')}\\*\\* \\([^)]*\\) : (.*)$`, 'm').exec(texte)?.[1] ?? null;

/**
 * Le journal de révision entier d'une spécification du dépôt : le fichier que déclare son manifeste, `journal`, ou, à
 * défaut, son point d'entrée (EVOLUTION.md, section 7) ; `null` s'il n'existe pas.
 */
function journalDe(depot, nom) {
  const dossier = join(depot, 'specs', nom);
  let fichier = 'SKILL.md';
  try {
    const m = JSON.parse(lire(join(dossier, 'manifest.json')));
    if (typeof m.journal === 'string') fichier = m.journal;
  } catch {
    // Sans manifeste lisible, le journal est cherché dans le point d'entrée.
  }
  const chemin = join(dossier, ...fichier.split('/'));
  return existsSync(chemin) ? lire(chemin) : null;
}

/**
 * Les correctifs de références que nomme le CHANGELOG (D13.INV-10 ; EVOLUTION.md, EV38) : une section les nomme en
 * une ligne, « - Cascade : skill X.Y.Z, … », et chacun a son entrée au journal du skill, qui commence par
 * « correctif de références » ; le journal se lit là où il vit, dans le fichier que déclare le manifeste ou dans le
 * point d'entrée.
 */
export function controlerCascades({ depot = RACINE } = {}) {
  const chemin = join(depot, 'CHANGELOG.md');
  if (!existsSync(chemin)) return { erreurs: [], versions: 0, sections: 0 };
  const erreurs = [];
  let versions = 0;
  let sections = 0;
  for (const s of sectionsDuChangelog(lire(chemin))) {
    if (s.cascades.length === 0) continue;
    sections++;
    const ou = `CHANGELOG, « ${s.titre} »`;
    if (s.cascades.length > 1) erreurs.push(`${ou} : ${s.cascades.length} lignes « Cascade », une seule attendue`);
    const nommees = versionsNommees(s.cascades[0]);
    if (nommees === null) {
      erreurs.push(`${ou} : « Cascade : ${s.cascades[0]} », des versions « skill X.Y.Z » séparées par des virgules attendues`);
      continue;
    }
    for (const { nom, version } of nommees) {
      versions++;
      const journal = journalDe(depot, nom);
      const entree = journal === null ? null : entreeDeJournal(journal, version);
      if (entree === null) erreurs.push(`${ou} : ${nom} ${version}, sans entrée au journal de ${nom}`);
      else if (!CORRECTIF_DE_REFERENCES.test(entree)) erreurs.push(`${ou} : ${nom} ${version}, dont l'entrée de journal ne commence pas par « correctif de références » (EVOLUTION.md, EV38)`);
    }
  }
  return { erreurs, versions, sections };
}

/**
 * Ce qui distingue deux textes au-delà des versions permises et des empreintes sha256, ou `null` : hors des lignes
 * vides, ils ont les mêmes lignes, qui ne changent que par un couple de versions permis ou une empreinte.
 */
function ecartDeLignes(chemin, x, y, permis) {
  const avant = x.split('\n').filter((l) => l.trim() !== '');
  const apres = y.split('\n').filter((l) => l.trim() !== '');
  if (avant.length !== apres.length) return `${chemin}, des lignes ${apres.length > avant.length ? 'ajoutées' : 'retirées'}`;
  for (let i = 0; i < avant.length; i++) {
    if (avant[i] === apres[i]) continue;
    const u = avant[i].split(JETON);
    const v = apres[i].split(JETON);
    const ligne = `${chemin}, ligne « ${apres[i].trim().slice(0, 80)} »`;
    if (u.length !== v.length) return `${ligne} changée`;
    for (let k = 0; k < u.length; k++) {
      if (u[k] === v[k]) continue;
      if (k % 2 === 0) return `${ligne} changée`;
      if (SHA256.test(u[k]) && SHA256.test(v[k])) continue;
      if (!permis.has(`${u[k]}→${v[k]}`)) return `${chemin}, ${u[k]} devenu ${v[k]}, une version qu'elle ne monte pas`;
    }
  }
  return null;
}

/**
 * Ce qui empêche une version d'être un correctif de références, ou `null` (D13.INV-10) : hors de l'archive de sa
 * version précédente, que seule elle ajoute, de son entrée de journal et de la version précédente que son manifeste
 * ajoute à ses `previousVersions`, chaque fichier de sa spécification garde ses lignes, qui ne changent que par les
 * versions permises, la sienne et celles qu'elle monte, ou par des empreintes sha256. Quand le journal vit à part,
 * le point d'entrée n'en garde que l'entrée de sa version (EVOLUTION.md, section 7) : celle de la version précédente
 * s'en retire, sans écart.
 */
function ecartDeCascade({ git, montrer, depart, nom, de, a, permis }) {
  const dossier = `specs/${nom}/`;
  const changes = git('diff', '--name-status', '--no-renames', depart, 'HEAD', '--', dossier).split('\n').filter(Boolean).map((l) => l.split('\t'));
  for (const [statut, chemin] of changes) {
    if (statut === 'A' && chemin === `${dossier}archives/SKILL-v${de}.md`) continue;
    if (statut !== 'M') return `${chemin} ${statut === 'A' ? 'ajouté' : statut === 'D' ? 'retiré' : 'changé de nature'}`;
    const x = montrer(depart, chemin);
    const y = montrer('HEAD', chemin);
    if (x === null || y === null || x.includes('\0') || y.includes('\0')) return `${chemin}, fichier binaire, changé`;
    if (chemin === `${dossier}manifest.json`) {
      // Le manifeste se lit en JSON : ses versions précédentes gagnent la sienne, le reste suit la même règle.
      const m1 = JSON.parse(x);
      const m2 = JSON.parse(y);
      const attendues = [...(m1.previousVersions ?? []), { version: de, file: `archives/SKILL-v${de}.md` }];
      if (JSON.stringify(m2.previousVersions ?? []) !== JSON.stringify(attendues)) return `${chemin}, previousVersions autres que les précédentes et ${de}`;
      const reste = (m) => JSON.stringify({ ...m, previousVersions: undefined }, null, 2);
      const ecart = ecartDeLignes(chemin, reste(m1), reste(m2), permis);
      if (ecart) return ecart;
      continue;
    }
    // L'entrée de sa version, que seule elle ajoute ; et celle de la précédente, que le fichier ne garde plus, quand il
    // ne garde que l'entrée de sa version.
    const entree = (v) => (l) => l.startsWith(`**${v}** (`);
    const apres = y.split('\n');
    const avant = apres.some(entree(de)) ? x : x.split('\n').filter((l) => !entree(de)(l)).join('\n');
    const ecart = ecartDeLignes(chemin, avant, apres.filter((l) => !entree(a)(l)).join('\n'), permis);
    if (ecart) return ecart;
  }
  return null;
}

/**
 * Les versions qu'une pull request publie, contre sa base (D13.INV-10 ; EVOLUTION.md, EV38) : celles dont le
 * manifeste change de version, du point où elle quitte sa base à HEAD. Un correctif de références se certifie : ses
 * fichiers ne changent que par sa version, par les versions qu'il monte de ses références et de ses fichiers
 * partagés, et par des empreintes. Une version certifiée se dit correctif de références à son journal, une version qui
 * s'en dit l'est, et les lignes « - Cascade : … » qu'ajoute la pull request les nomment toutes, et elles seules. Les
 * commits seuls comptent, pas l'arbre de travail.
 */
export function certifierCascades({ depot = RACINE, base } = {}) {
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 256 * 1024 * 1024 });
  if (typeof base !== 'string' || !/^[\w./-]+$/.test(base) || base.startsWith('-')) return { erreurs: [`base « ${base} » : une révision attendue, comme origin/main ou une empreinte`], bilan: null };
  let depart;
  try {
    depart = git('merge-base', base, 'HEAD').trim();
  } catch {
    return { erreurs: [`base ${base} : introuvable, ou sans ancêtre commun avec HEAD ; l'historique entier est attendu`], bilan: null };
  }
  const montrer = (revision, chemin) => {
    try {
      return git('show', `${revision}:${chemin}`).replace(/^﻿/, '').replace(/\r\n/g, '\n');
    } catch {
      return null;
    }
  };
  const versions = [];
  for (const dossier of git('ls-tree', '--name-only', 'HEAD', 'specs/').split('\n').filter(Boolean)) {
    const nom = dossier.replace(/^specs\//, '');
    const apres = montrer('HEAD', `specs/${nom}/manifest.json`);
    const avant = montrer(depart, `specs/${nom}/manifest.json`);
    if (apres === null || avant === null) continue;
    const m2 = JSON.parse(apres);
    const m1 = JSON.parse(avant);
    if (m1.version === m2.version) continue;
    const permis = new Set([`${m1.version}→${m2.version}`]);
    for (const r of m2.references ?? []) {
      const x = (m1.references ?? []).find((y) => y.name === r.name);
      if (x && x.version !== r.version) permis.add(`${x.version}→${r.version}`);
    }
    for (const s of m2.shared ?? []) {
      const x = (m1.shared ?? []).find((y) => y.path === s.path);
      if (x && x.version !== s.version) permis.add(`${x.version}→${s.version}`);
    }
    const ecart = ecartDeCascade({ git, montrer, depart, nom, de: m1.version, a: m2.version, permis });
    const entree = entreeDeJournal(montrer('HEAD', `specs/${nom}/SKILL.md`) ?? '', m2.version) ?? '';
    versions.push({ nom, de: m1.version, a: m2.version, marque: CORRECTIF_DE_REFERENCES.test(entree), certifiee: ecart === null, ecart });
  }
  const lignes = (revision) => (montrer(revision, 'CHANGELOG.md') ?? '').split('\n').filter((l) => CASCADE.test(l));
  const deja = new Set(lignes(depart));
  const nouvelles = lignes('HEAD').filter((l) => !deja.has(l));
  const erreurs = [];
  const nommees = [];
  for (const l of nouvelles) {
    const lues = versionsNommees(CASCADE.exec(l)[1]);
    if (lues === null) erreurs.push(`CHANGELOG : « ${l.slice(2)} », des versions « skill X.Y.Z » séparées par des virgules attendues`);
    else nommees.push(...lues);
  }
  const nommee = (v) => nommees.some((n) => n.nom === v.nom && n.version === v.a);
  for (const v of versions) {
    const ici = `${v.nom} ${v.a}`;
    if (v.marque && !v.certifiee) erreurs.push(`${ici} : se dit correctif de références, mais ${v.ecart} (EVOLUTION.md, EV38)`);
    else if (!v.marque && v.certifiee) erreurs.push(`${ici} : ne fait que suivre ses références ; son entrée de journal commence par « correctif de références » (EVOLUTION.md, EV38)`);
    else if (v.marque && !nommee(v)) erreurs.push(`${ici} : un correctif de références, que la section de sa pull request nomme, « - Cascade : … » (EVOLUTION.md, EV38)`);
  }
  for (const n of nommees) {
    if (!versions.some((v) => v.nom === n.nom && v.a === n.version)) erreurs.push(`CHANGELOG : « Cascade » nomme ${n.nom} ${n.version}, que la pull request ne publie pas (EVOLUTION.md, EV38)`);
  }
  const cascades = versions.filter((v) => v.marque && v.certifiee);
  return { erreurs, bilan: { base: depart.slice(0, 7), versions: versions.map((v) => `${v.nom} ${v.a}`), cascades: cascades.map((v) => `${v.nom} ${v.a}`) } };
}

/**
 * Les comptes lus avant chaque plan (D13.INV-4). Une section du CHANGELOG qui consigne un plan ratifié, « Décisions
 * ratifiées avant la rédaction (plan du jalon … », cite une fois, « Comptes lus avant le plan (commit `…`) : … », les
 * comptes du dépôt au commit sur lequel le plan s'appuie, un ancêtre du commit qui écrit la ligne, ou de la branche
 * courante tant qu'elle n'est pas commitée ; ils se recalculent à l'identique, de l'historique et du CHANGELOG de ce
 * commit. L'obligation part de la plus ancienne section qui cite
 * les siens, sans effet rétroactif : elle vaut pour toute section de plan plus récente, par sa date ou, le même jour,
 * au-dessus d'elle dans son groupe. Sans historique Git, rien ne se recalcule : `verifie` est faux, sans erreur ; un
 * clone superficiel, qui tronque l'historique, est refusé dès qu'une ligne est à recalculer.
 */
export function controlerComptesDesPlans({ depot = RACINE } = {}) {
  const chemin = join(depot, 'CHANGELOG.md');
  if (!existsSync(chemin)) return { erreurs: [], lignes: 0, verifie: true };
  const sections = [];
  let groupe = 0;
  let courante = null;
  for (const [k, l] of lire(chemin).split('\n').entries()) {
    if (/^## /.test(l)) {
      groupe++;
      courante = null;
      continue;
    }
    const s = SECTION_CHANGELOG.exec(l);
    if (s) {
      courante = { titre: l.slice(4), date: s[1], groupe, rang: sections.filter((x) => x.groupe === groupe).length, plan: false, comptes: [] };
      sections.push(courante);
      continue;
    }
    if (!courante) continue;
    if (PLAN_RATIFIE.test(l)) courante.plan = true;
    const c = COMPTES_DU_PLAN.exec(l);
    if (c) courante.comptes.push({ commit: c[1], texte: c[2], numero: k + 1 });
  }
  const erreurs = [];
  const citees = sections.filter((s) => s.comptes.length > 0);
  if (citees.length === 0) return { erreurs, lignes: 0, verifie: true };
  // La plus ancienne section qui cite ses comptes : la plus ancienne date ; le même jour, la plus basse de son groupe.
  const ancre = citees.reduce((a, s) => (s.date < a.date || (s.date === a.date && s.groupe === a.groupe && s.rang > a.rang) ? s : a));
  const soumise = (s) => s.date > ancre.date || (s.date === ancre.date && s.groupe === ancre.groupe && s.rang <= ancre.rang);
  for (const s of sections) {
    const ou = `CHANGELOG, « ${s.titre} »`;
    if (s.comptes.length > 1) erreurs.push(`${ou} : ${s.comptes.length} lignes « Comptes lus avant le plan », une seule attendue`);
    if (s.comptes.length > 0 && !s.plan) erreurs.push(`${ou} : des comptes lus avant un plan, sans plan ratifié dans la section`);
    if (s.plan && s.comptes.length === 0 && soumise(s)) erreurs.push(`${ou} : un plan ratifié sans ses comptes lus avant lui ; « observatoire.mjs depot --jusqua <commit> --ligne » les écrit`);
  }
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
      erreurs.push('clone superficiel : l\'historique est tronqué, les comptes lus avant les plans ne se recalculent pas ; extraire l\'historique entier');
      return { erreurs, lignes: citees.length, verifie: false };
    }
  } catch {
    return { erreurs, lignes: citees.length, verifie: false };
  }
  for (const s of citees) for (const { commit, texte, numero } of s.comptes) {
    const ou = `CHANGELOG, « ${s.titre} »`;
    if (!COMMIT.test(commit)) {
      erreurs.push(`${ou} : commit « ${commit} », son empreinte, de 7 à 40 chiffres hexadécimaux`);
      continue;
    }
    // Le commit qui écrit la ligne, lu par git blame ; une ligne pas encore commitée se rapporte à la branche courante.
    let auteur = null;
    try {
      const b = git('blame', '--porcelain', '-L', `${numero},${numero}`, '--', 'CHANGELOG.md').split(' ')[0];
      if (/^[0-9a-f]{40}$/.test(b) && !/^0+$/.test(b)) auteur = b;
    } catch {
      auteur = null;
    }
    try {
      execFileSync('git', ['merge-base', '--is-ancestor', commit, auteur ?? 'HEAD'], { cwd: depot, stdio: 'ignore' });
    } catch {
      const de = auteur === null ? 'de la branche courante' : `du commit qui écrit la ligne, ${auteur.slice(0, 7)}`;
      erreurs.push(`${ou} : le commit ${commit} n'est pas un ancêtre ${de} : les comptes se lisent avant le plan, sur son historique`);
      continue;
    }
    const r = observerDepot({ depot, jusqua: commit });
    if (r.erreurs.length > 0) {
      erreurs.push(...r.erreurs.map((e) => `${ou} : ${e}`));
      continue;
    }
    const attendue = ligneDesComptes(r.resume);
    if (texte !== attendue) erreurs.push(`${ou} : les comptes cités diffèrent de ceux de l'historique au commit ${commit} ; recalculés : ${attendue}`);
  }
  return { erreurs, lignes: citees.length, verifie: true };
}

// ---------------------------------------------------------------------------
// Les refus de la CI (D13.INV-6)
// ---------------------------------------------------------------------------

/** L'export des contrôles de la CI, versionné dans le dépôt, et son format fermé. */
export const CI = 'observatoire/ci/controles.json';
export const FORMAT_CI = 'observatoire.ci/1';
/** Conclusions d'un contrôle qui refusent un commit ; ignoré, neutre ou annulé n'en sont pas. */
export const REFUS_CI = ['failure', 'startup_failure', 'timed_out'];
const SHA = /^[0-9a-f]{40}$/;
const DEPOT_FORGE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;

/**
 * Des valeurs JSON mises bout à bout, comme les écrit `gh api --paginate`, page après page ; seuls des blancs les
 * séparent. Renvoie la liste des valeurs, objets ou listes.
 */
export function valeursJson(texte) {
  const valeurs = [];
  let profondeur = 0;
  let debut = -1;
  let chaine = false;
  let echappe = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (chaine) {
      if (echappe) echappe = false;
      else if (c === '\\') echappe = true;
      else if (c === '"') chaine = false;
      continue;
    }
    if (profondeur === 0 && c !== '{' && c !== '[') {
      if (/\s/.test(c) || c === '﻿') continue;
      throw new Error(`caractère « ${c} » hors d'une valeur JSON`);
    }
    if (c === '"') chaine = true;
    else if (c === '{' || c === '[') {
      if (profondeur === 0) debut = i;
      profondeur++;
    } else if (c === '}' || c === ']') {
      profondeur--;
      if (profondeur === 0) valeurs.push(JSON.parse(texte.slice(debut, i + 1)));
    }
  }
  if (profondeur !== 0 || chaine) throw new Error('JSON tronqué');
  return valeurs;
}

/**
 * L'export des contrôles de la CI, lu et contrôlé au format `observatoire.ci/1` : le dépôt de la forge ; par pull
 * request fusionnée, par numéro croissant, son numéro, sa branche, l'empreinte de son commit de fusion ; pour chacun
 * de ses commits, dans l'ordre de la forge, son empreinte, le nombre de ses contrôles conclus et les noms, triés,
 * de ceux qui le refusent. Renvoie `{ export, erreurs }`.
 */
export function lireExportCi(texte, nom = CI) {
  const erreurs = [];
  const e = (m) => erreurs.push(`${nom} : ${m}`);
  let x;
  try {
    x = JSON.parse(texte.replace(/^﻿/, ''));
  } catch (err) {
    return { export: null, erreurs: [`${nom} : JSON illisible (${err.message})`] };
  }
  if (!estObjet(x)) return { export: null, erreurs: [`${nom} : un objet attendu`] };
  const cles = (o, attendues, ou) => {
    for (const k of Object.keys(o)) if (!attendues.includes(k)) e(`${ou} : clé inconnue « ${k} »`);
  };
  cles(x, ['format', 'depot', 'pullRequests'], 'export');
  if (x.format !== FORMAT_CI) e(`format « ${x.format} » : ${FORMAT_CI} attendu`);
  if (typeof x.depot !== 'string' || !DEPOT_FORGE.test(x.depot)) e(`depot « ${x.depot} » : propriétaire/nom de la forge attendu`);
  if (!Array.isArray(x.pullRequests)) {
    e('pullRequests : une liste attendue');
    return { export: null, erreurs };
  }
  let precedente = 0;
  x.pullRequests.forEach((p, i) => {
    if (!estObjet(p)) {
      e(`pullRequests[${i}] : un objet attendu`);
      return;
    }
    const ou = `pull request ${Number.isInteger(p.pr) ? `n° ${p.pr}` : `[${i}]`}`;
    cles(p, ['pr', 'branche', 'fusion', 'commits'], ou);
    if (!Number.isInteger(p.pr) || p.pr < 1) e(`${ou} : numéro entier attendu`);
    else {
      if (p.pr <= precedente) e(`${ou} : les pull requests vont par numéro croissant, chacune une fois`);
      precedente = p.pr;
    }
    if (typeof p.branche !== 'string' || p.branche === '') e(`${ou} : branche attendue`);
    if (typeof p.fusion !== 'string' || !SHA.test(p.fusion)) e(`${ou} : fusion, l'empreinte entière de son commit de fusion, attendue`);
    if (!Array.isArray(p.commits) || p.commits.length === 0) {
      e(`${ou} : commits, une liste non vide, attendue`);
      return;
    }
    const vus = new Set();
    p.commits.forEach((c, j) => {
      if (!estObjet(c)) {
        e(`${ou}, commits[${j}] : un objet attendu`);
        return;
      }
      const ouc = `${ou}, commit ${typeof c.sha === 'string' ? c.sha.slice(0, 7) : `[${j}]`}`;
      cles(c, ['sha', 'controles', 'refus'], ouc);
      if (typeof c.sha !== 'string' || !SHA.test(c.sha)) e(`${ouc} : empreinte entière attendue`);
      else if (vus.has(c.sha)) e(`${ouc} : cité deux fois`);
      else vus.add(c.sha);
      if (!Number.isInteger(c.controles) || c.controles < 0) e(`${ouc} : controles, un entier positif ou nul, attendu`);
      if (!Array.isArray(c.refus) || c.refus.some((n) => typeof n !== 'string' || n === '')) e(`${ouc} : refus, une liste de noms de contrôles, attendue`);
      else {
        if (c.refus.join('\n') !== [...new Set(c.refus)].sort().join('\n')) e(`${ouc} : refus, des noms triés, chacun une fois`);
        if (Number.isInteger(c.controles) && c.refus.length > c.controles) e(`${ouc} : plus de refus que de contrôles`);
      }
    });
  });
  return { export: erreurs.length === 0 ? x : null, erreurs };
}

/** L'export, en texte déterministe : une ligne par pull request, une ligne par commit, rien d'autre. */
export function ecrireExportCi(x) {
  const lignes = ['{', `  "format": ${JSON.stringify(x.format)},`, `  "depot": ${JSON.stringify(x.depot)},`, '  "pullRequests": ['];
  x.pullRequests.forEach((p, i) => {
    lignes.push(`    { "pr": ${p.pr}, "branche": ${JSON.stringify(p.branche)}, "fusion": ${JSON.stringify(p.fusion)}, "commits": [`);
    p.commits.forEach((c, j) => lignes.push(`      { "sha": ${JSON.stringify(c.sha)}, "controles": ${c.controles}, "refus": ${JSON.stringify(c.refus)} }${j < p.commits.length - 1 ? ',' : ''}`));
    lignes.push(`    ] }${i < x.pullRequests.length - 1 ? ',' : ''}`);
  });
  lignes.push('  ]', '}');
  return `${lignes.join('\n')}\n`;
}

/**
 * Un relevé de la forge, fait hors de l'outil par `gh api` (module `depot`, section 6), traduit en export, hors
 * ligne : `pulls.json`, les pull requests fermées ; `commits/<n>.json`, les commits de chaque pull request
 * fusionnée ; `controles/<empreinte>.json`, les contrôles de chaque commit. Un fichier absent, un contrôle en cours
 * ou un relevé de plusieurs dépôts sont refusés. Renvoie `{ export, erreurs }`.
 */
export function importerCi(dossier) {
  const erreurs = [];
  const valeurs = (rel) => {
    const chemin = join(dossier, ...rel.split('/'));
    if (!existsSync(chemin)) {
      erreurs.push(`relevé incomplet : ${rel} absent`);
      return null;
    }
    try {
      return valeursJson(readFileSync(chemin, 'utf8'));
    } catch (x) {
      erreurs.push(`${rel} : ${x.message}`);
      return null;
    }
  };
  const pages = valeurs('pulls.json');
  if (pages === null) return { export: null, erreurs };
  const fusionnees = pages.flat().filter((p) => estObjet(p) && typeof p.merged_at === 'string');
  if (fusionnees.length === 0) return { export: null, erreurs: ['pulls.json : aucune pull request fusionnée'] };
  const depots = [...new Set(fusionnees.map((p) => p.base?.repo?.full_name))];
  if (depots.length !== 1 || typeof depots[0] !== 'string') erreurs.push(`pulls.json : un seul dépôt attendu, ${depots.join(', ')}`);
  const vues = new Set();
  const pullRequests = [];
  for (const p of [...fusionnees].sort((a, b) => a.number - b.number)) {
    if (vues.has(p.number)) continue;
    vues.add(p.number);
    const liste = valeurs(`commits/${p.number}.json`);
    if (liste === null) continue;
    const commits = [];
    for (const c of liste.flat()) {
      if (!estObjet(c) || !SHA.test(c.sha ?? '')) {
        erreurs.push(`commits/${p.number}.json : un commit sans empreinte entière`);
        continue;
      }
      const reponses = valeurs(`controles/${c.sha}.json`);
      if (reponses === null) continue;
      const runs = reponses.flatMap((r) => (estObjet(r) && Array.isArray(r.check_runs) ? r.check_runs : []));
      const enCours = runs.filter((r) => r.status !== 'completed' || r.conclusion === null || r.conclusion === undefined);
      if (enCours.length > 0) {
        erreurs.push(`controles/${c.sha}.json : ${accord(enCours.length, 'contrôle en cours', 'contrôles en cours')}, ${enCours.map((r) => r.name).join(', ')} ; relever après leur fin`);
        continue;
      }
      commits.push({ sha: c.sha, controles: runs.length, refus: [...new Set(runs.filter((r) => REFUS_CI.includes(r.conclusion)).map((r) => r.name))].sort() });
    }
    if (!SHA.test(p.merge_commit_sha ?? '')) erreurs.push(`pulls.json : pull request n° ${p.number} sans merge_commit_sha`);
    pullRequests.push({ pr: p.number, branche: p.head?.ref ?? '', fusion: p.merge_commit_sha, commits });
  }
  if (erreurs.length > 0) return { export: null, erreurs };
  const x = { format: FORMAT_CI, depot: depots[0], pullRequests };
  const relu = lireExportCi(ecrireExportCi(x), 'export importé');
  return relu.erreurs.length > 0 ? { export: null, erreurs: relu.erreurs } : { export: x, erreurs: [] };
}

/**
 * Un export complété (D13.INV-7) : les pull requests d'un relevé ajoutées à l'export, par numéro croissant, sans
 * toucher aux autres ; un autre dépôt, ou une pull request déjà présente, sont refusés. Renvoie `{ export, erreurs }`.
 */
export function ajouterExportCi(ancien, nouveau) {
  const erreurs = [];
  if (ancien.depot !== nouveau.depot) erreurs.push(`export de ${ancien.depot}, relevé de ${nouveau.depot} : un seul dépôt`);
  const presentes = new Set(ancien.pullRequests.map((p) => p.pr));
  for (const p of nouveau.pullRequests) if (presentes.has(p.pr)) erreurs.push(`pull request n° ${p.pr} déjà dans l'export : relever le dépôt en entier pour la relever de nouveau`);
  if (erreurs.length > 0) return { export: null, erreurs };
  const x = { format: FORMAT_CI, depot: ancien.depot, pullRequests: [...ancien.pullRequests, ...nouveau.pullRequests].sort((a, b) => a.pr - b.pr) };
  const relu = lireExportCi(ecrireExportCi(x), 'export complété');
  return relu.erreurs.length > 0 ? { export: null, erreurs: relu.erreurs } : { export: x, erreurs: [] };
}

/**
 * Les refus de la CI des pull requests d'une vue, celles qu'a fusionnées l'historique lu et que l'export couvre (D13.INV-6) :
 * un commit est refusé si un de ses contrôles le refuse ; un commit sans contrôle n'est ni refusé ni accepté ; une
 * fusion malgré un refus est celle dont le dernier commit, sa tête à la fusion, est refusé.
 */
function mesurerCi(x, numeros) {
  const couvertes = new Map(x.pullRequests.map((p) => [p.pr, p]));
  const vues = [...numeros].filter((n) => couvertes.has(n)).sort((a, b) => a - b).map((n) => couvertes.get(n));
  const parPullRequest = vues.map((p) => {
    const refuses = p.commits.filter((c) => c.refus.length > 0);
    return {
      pr: p.pr,
      commits: p.commits.length,
      controles: p.commits.filter((c) => c.controles > 0).length,
      refuses: refuses.length,
      refus: [...new Set(refuses.flatMap((c) => c.refus))].sort(),
      fusionMalgreRefus: p.commits.at(-1).refus.length > 0,
    };
  });
  const parControle = new Map();
  for (const p of vues) for (const c of p.commits) for (const nom of c.refus) parControle.set(nom, (parControle.get(nom) ?? 0) + 1);
  const somme = (cle) => parPullRequest.reduce((s, p) => s + p[cle], 0);
  return {
    pullRequests: vues.length,
    nonRelevees: [...numeros].filter((n) => !couvertes.has(n)).sort((a, b) => a - b),
    commits: { controles: somme('controles'), refuses: somme('refuses'), sansControle: somme('commits') - somme('controles') },
    refusees: parPullRequest.filter((p) => p.refuses > 0).map((p) => p.pr),
    fusionsMalgreRefus: parPullRequest.filter((p) => p.fusionMalgreRefus).map((p) => p.pr),
    controles: [...parControle].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)).map(([nom, refus]) => ({ nom, refus })),
    parPullRequest,
  };
}

/**
 * L'export des contrôles de la CI, tel que le dépôt doit le garder (D13.INV-6, `EVOLUTION.md`, EV36) : présent, au
 * format ; il couvre toute pull request dont le CHANGELOG consigne les décisions ; avec l'historique Git, chaque commit
 * de fusion cité est dans l'historique de la branche courante, chaque commit cité dans sa pull request, quand elle est
 * fusionnée par un merge commit, et l'export couvre chaque pull request fusionnée avant le commit qui l'écrit, ou avant
 * la branche courante tant qu'il n'est pas commité. Sans historique Git, la forme et les consignations seules se
 * vérifient : `verifie` est faux, sans erreur ; un clone superficiel est refusé.
 */
export function controlerExportCi({ depot = RACINE } = {}) {
  const chemin = join(depot, ...CI.split('/'));
  if (!existsSync(chemin)) return { erreurs: [`${CI} absent : chaque consignation dépose l'export des contrôles de la CI (EVOLUTION.md, EV36)`], bilan: null };
  const lu = lireExportCi(readFileSync(chemin, 'utf8'));
  if (lu.erreurs.length > 0) return { erreurs: lu.erreurs, bilan: null };
  const x = lu.export;
  const erreurs = [];
  const couvertes = new Set(x.pullRequests.map((p) => p.pr));
  const changelog = join(depot, 'CHANGELOG.md');
  if (existsSync(changelog)) {
    const consignees = new Set();
    for (const l of lire(changelog).split('\n')) {
      const m = RATIFIEES.exec(l);
      if (m) consignees.add(Number(m[1]));
    }
    for (const n of [...consignees].sort((a, b) => a - b)) if (!couvertes.has(n)) erreurs.push(`${CI} : la pull request n° ${n}, dont le CHANGELOG consigne les décisions, n'y figure pas ; la consignation dépose l'export à jour (EVOLUTION.md, EV36)`);
  }
  const tous = x.pullRequests.flatMap((p) => p.commits);
  const bilan = {
    pullRequests: x.pullRequests.length,
    commits: tous.length,
    controles: tous.filter((c) => c.controles > 0).length,
    refuses: tous.filter((c) => c.refus.length > 0).length,
    fusionsMalgreRefus: x.pullRequests.filter((p) => p.commits.at(-1).refus.length > 0).map((p) => p.pr),
    fusionsCouvertes: 0,
    verifie: false,
  };
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  // L'historique de la branche courante, chaque commit avec ses parents, lu en une fois.
  let historique;
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
      erreurs.push('clone superficiel : l\'historique est tronqué, l\'export des contrôles de la CI ne se confronte pas à lui ; extraire l\'historique entier');
      return { erreurs, bilan };
    }
    historique = new Map(git('rev-list', '--parents', 'HEAD').split('\n').filter(Boolean).map((ligne) => {
      const [commit, ...parents] = ligne.split(' ');
      return [commit, parents];
    }));
  } catch {
    return { erreurs, bilan };
  }
  for (const p of x.pullRequests) {
    const parents = historique.get(p.fusion);
    if (parents === undefined) {
      erreurs.push(`${CI} : pull request n° ${p.pr} : son commit de fusion, ${p.fusion.slice(0, 7)}, n'est pas dans l'historique de la branche courante`);
      continue;
    }
    // Une fusion sans merge commit, que `depot` ne lit pas, ne se confronte que par son commit.
    if (parents.length < 2) continue;
    // Ses commits : ceux de son second parent que le premier n'a pas, ceux que `depot` compte.
    const siens = new Set(git('rev-list', `${parents[0]}..${parents[1]}`).split('\n').filter(Boolean));
    for (const c of p.commits) if (!siens.has(c.sha)) erreurs.push(`${CI} : pull request n° ${p.pr} : le commit ${c.sha.slice(0, 7)} n'est pas dans sa pull request`);
  }
  // Le commit qui écrit l'export : le dernier qui le change, ou la branche courante tant qu'il n'est pas commité tel
  // quel. Le texte se compare en fins de ligne LF : une extraction en CRLF ne le rend pas « modifié ».
  let ecrivain = 'HEAD';
  let commite = null;
  try {
    commite = git('show', `HEAD:${CI}`);
  } catch {
    commite = null;
  }
  const enLf = (s) => s.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');
  if (commite !== null && enLf(commite) === enLf(readFileSync(chemin, 'utf8'))) {
    const dernier = git('log', '-1', '--format=%H', '--', CI).trim();
    if (dernier) ecrivain = dernier;
  }
  const avant = git('log', '--first-parent', '--merges', '--format=%P%x09%s', ecrivain).split('\n').filter(Boolean).flatMap((ligne) => {
    const [parents, sujet] = ligne.split('\t');
    const m = FUSION_PR.exec(sujet ?? '');
    return m && parents.split(' ').length > 1 ? [Number(m[1])] : [];
  });
  for (const n of [...avant].sort((a, b) => a - b)) if (!couvertes.has(n)) erreurs.push(`${CI} : la pull request n° ${n}, fusionnée avant le commit qui écrit l'export, n'y figure pas (EVOLUTION.md, EV36)`);
  bilan.fusionsCouvertes = avant.length;
  bilan.verifie = true;
  return { erreurs, bilan };
}

const CONTRAT = 'EVOLUTION.md';
const TITRE_CONTRAT = /^# Principe d'évolution des structures, version (\d+\.\d+\.\d+)$/m;
const REGLE_CONTRAT = /^(?:\d+\. |- )?\*\*EV(\d+)\*\*( \(sûreté\))? : (.+)$/;
const JOURNAL_CONTRAT = /^## \d+\. Journal du contrat$/;
const ENTREE_CONTRAT = /^\*\*(\d+\.\d+\.\d+)\*\* \((\d{4}-\d{2}-\d{2})\) : (.*)$/;
const DECOMPTE_REGLES = /Règles : (\d+), dont (\d+) de sûreté, empreinte `([0-9a-f]{64})`/;
const ARCHIVE_CONTRAT = /^EVOLUTION-v(\d+\.\d+\.\d+)\.md$/;

/** L'empreinte des règles du contrat : chacune, par numéro, son identifiant, sa marque de sûreté et son texte. */
export const empreinteDesRegles = (regles) => sha256(JSON.stringify([...regles].sort((a, b) => a.id - b.id).map((r) => [r.id, r.surete, r.texte])));

/**
 * Le contrat d'évolution lu dans son texte : sa version, dans son titre ; ses règles, `EVn`, marquées en tête de leur
 * ligne, de sûreté pour certaines, hors des blocs de code ; les entrées de son journal, section « Journal du contrat ».
 */
export function lireContrat(texte) {
  const version = TITRE_CONTRAT.exec(texte)?.[1] ?? null;
  const regles = [];
  const doublons = [];
  const entrees = new Map();
  let journal = false;
  let code = false;
  for (const l of texte.replace(/^﻿/, '').replace(/\r\n/g, '\n').split('\n')) {
    if (/^```/.test(l)) code = !code;
    if (code) continue;
    if (/^## /.test(l)) journal = JOURNAL_CONTRAT.test(l);
    if (journal) {
      const e = ENTREE_CONTRAT.exec(l);
      if (e && !entrees.has(e[1])) entrees.set(e[1], e[3]);
      continue;
    }
    const r = REGLE_CONTRAT.exec(l);
    if (!r) continue;
    const id = Number(r[1]);
    if (regles.some((x) => x.id === id)) doublons.push(id);
    else regles.push({ id, surete: Boolean(r[2]), texte: r[3].trim() });
  }
  regles.sort((a, b) => a.id - b.id);
  return { version, regles, doublons, entrees, empreinte: empreinteDesRegles(regles) };
}

/**
 * Le contrat d'évolution, forme propre du dépôt (D13.INV-5 ; EVOLUTION.md, section 10.7). L'entrée du journal de sa
 * version dit le nombre de ses règles, dont celles de sûreté, et leur empreinte : une règle ne change donc qu'avec
 * une version nouvelle, dont l'archive de chaque version précédente, `archives/EVOLUTION-vX.Y.Z.md`, garde le texte,
 * jamais édité. Contre la dernière archive : une règle ajoutée, ou qui devient de sûreté, renforce le contrat ; une
 * règle retirée ou reformulée le relâche, et l'entrée cite ses preuves, « Preuves : », et son examen indépendant,
 * `observatoire/examens/evolution-<version>.md`, d'objet `evolution`, à qui elle répond s'il est défavorable ; tout
 * changement dit sa migration ; une règle de sûreté ne s'affaiblit jamais, et un identifiant n'est jamais repris.
 * `examens` : ceux du dépôt, tels que `lireExamens` les rend.
 */
export function controlerContrat({ depot = RACINE, examens = lireExamens(depot).examens } = {}) {
  const erreurs = [];
  const chemin = join(depot, CONTRAT);
  if (!existsSync(chemin)) return { erreurs: [`${CONTRAT} absent`], bilan: null };
  const c = lireContrat(lire(chemin));
  const erreur = (m) => erreurs.push(`${CONTRAT} : ${m}`);
  if (c.version === null) erreur('titre « # Principe d\'évolution des structures, version X.Y.Z » attendu');
  for (const id of c.doublons) erreur(`règle EV${id} marquée deux fois`);
  if (c.regles.length === 0) erreur('aucune règle EVn');
  const decompte = (entree) => DECOMPTE_REGLES.exec(entree ?? '');
  const entree = c.version === null ? undefined : c.entrees.get(c.version);
  if (c.version !== null && entree === undefined) erreur(`le journal du contrat n'a pas d'entrée pour ${c.version}`);
  const d = decompte(entree);
  const surete = c.regles.filter((r) => r.surete).length;
  if (entree !== undefined) {
    if (!d) erreur(`l'entrée ${c.version} du journal ne dit pas ses règles, « Règles : N, dont K de sûreté, empreinte \`…\` »`);
    else if (Number(d[1]) !== c.regles.length || Number(d[2]) !== surete || d[3] !== c.empreinte) erreur(`règles changées sans version nouvelle : l'entrée ${c.version} dit ${d[1]} règles, dont ${d[2]} de sûreté, empreinte ${d[3].slice(0, 12)}…, le texte en a ${c.regles.length}, dont ${surete} de sûreté, empreinte ${c.empreinte.slice(0, 12)}… ; une règle ne change qu'avec une version nouvelle et son entrée`);
  }
  // Les archives : chacune intacte, ses règles telles que son entrée les dit ; une par version antérieure du journal.
  const dossier = join(depot, 'archives');
  const archives = existsSync(dossier) ? readdirSync(dossier).map((n) => ARCHIVE_CONTRAT.exec(n)).filter(Boolean).map((m) => ({ nom: m[0], version: m[1] })).sort((a, b) => comparerVersions(a.version, b.version)) : [];
  const lues = [];
  for (const a of archives) {
    const x = lireContrat(lire(join(dossier, a.nom)));
    const dx = decompte(x.entrees.get(a.version));
    if (x.version !== a.version) erreur(`archives/${a.nom} : sa version, ${x.version ?? 'absente'}, n'est pas celle de son nom`);
    else if (!dx || Number(dx[1]) !== x.regles.length || dx[3] !== x.empreinte) erreur(`archives/${a.nom} : ses règles ne sont plus celles de son entrée ; une archive n'est jamais éditée`);
    if (c.version !== null && comparerVersions(a.version, c.version) >= 0) erreur(`archives/${a.nom} : une archive précède la version courante, ${c.version}`);
    lues.push({ ...a, contrat: x });
  }
  if (c.version !== null) for (const v of c.entrees.keys()) if (v !== c.version && !archives.some((a) => a.version === v)) erreur(`version ${v} du journal sans son archive, archives/EVOLUTION-v${v}.md`);
  const bilan = { version: c.version, regles: c.regles.length, surete, precedente: null, ajoutees: [], relachees: [] };
  const precedente = lues.filter((a) => c.version === null || comparerVersions(a.version, c.version) < 0).at(-1);
  if (!precedente || entree === undefined) return { erreurs, bilan };
  bilan.precedente = precedente.version;
  const avant = new Map(precedente.contrat.regles.map((r) => [r.id, r]));
  const apres = new Map(c.regles.map((r) => [r.id, r]));
  const prises = new Set(lues.flatMap((a) => a.contrat.regles.map((r) => r.id)));
  let renforce = false;
  for (const [id, r] of avant) {
    const n = apres.get(id);
    if (n && n.texte === r.texte && n.surete === r.surete) continue;
    if (n && n.texte === r.texte && !r.surete && n.surete) {
      renforce = true;
      continue;
    }
    if (r.surete) erreur(`règle de sûreté EV${id} ${n ? 'affaiblie' : 'retirée'} depuis ${precedente.version} : une règle de sûreté ne s'affaiblit jamais (section 10.7)`);
    else bilan.relachees.push(`EV${id} ${n ? 'reformulée' : 'retirée'}`);
  }
  for (const id of apres.keys()) if (!avant.has(id)) {
    if (prises.has(id)) erreur(`EV${id} : identifiant déjà pris par une version antérieure ; une règle nouvelle prend un numéro neuf`);
    else bilan.ajoutees.push(`EV${id}`);
  }
  const exiger = (motif, quoi, raison) => {
    if (!entree.includes(motif)) erreur(`${raison} : l'entrée ${c.version} du journal ne dit pas ${quoi} (« ${motif} »)`);
  };
  if (bilan.ajoutees.length > 0 || bilan.relachees.length > 0 || renforce) exiger('Migration :', 'sa migration', `contrat changé depuis ${precedente.version}`);
  if (bilan.relachees.length > 0) {
    const raison = `contrat relâché depuis ${precedente.version} (${bilan.relachees.join(', ')})`;
    const fichier = `${EXAMENS}/evolution-${c.version}.md`;
    const examen = examens.find((e) => e.nom === `evolution-${c.version}.md` && e.entete.objet === 'evolution');
    if (!examen) erreur(`${raison} : examen absent, ${fichier} attendu, d'objet evolution (section 10.7)`);
    if (!entree.includes(fichier)) erreur(`${raison} : l'entrée ${c.version} du journal ne cite pas son examen, ${fichier}`);
    exiger('Preuves :', 'ses preuves', raison);
    if (examen?.entete.avis === 'defavorable') exiger("Réponse à l'examen", "sa réponse à l'avis défavorable", raison);
  }
  return { erreurs, bilan };
}

// ---------------------------------------------------------------------------
// Le bilan de la trajectoire (D13.INV-8)
// ---------------------------------------------------------------------------

/** Le bilan du passage au troisième ordre, figé à un commit qu'il nomme. */
export const BILAN = 'docs/troisieme-ordre/bilan.md';
const BILAN_FIGE = /^> Bilan figé le (\d{4}-\d{2}-\d{2}), au commit `([^`]*)`/;
const COMPTES_DU_BILAN = /^- Comptes du dépôt \(commit `([^`]*)`\) : (.*)$/;
const COUPLAGES_DU_BILAN = '| Couplage | En bref | Preuves | Statut | Ce qui manque |';
const VIABILITE = '| Couplage | Boucle | Preuves | Statut | Ce qui manque |';
const JALONS_DU_BILAN = '| Jalon | Pull request | Fusion | Consignation | Hors plan | Apport |';
const DECISIONS_DU_BILAN = '| Décision | Objet | Choix ratifié | Consigné |';
const CHOIX_DU_BILAN = '| Plan du jalon | Décision | Choix du développeur |';
const DECIDEES = /^- Décisions ratifiées (?:avant la rédaction \(plan du jalon (.+?)\)|\(pull request n° (\d+)\)) : (.*)$/;
const CONTRE = 'contre la recommandation';

/** Les rangs d'un tableau Markdown sous son en-tête exact, chacun ses cellules ; null sans l'en-tête. */
function rangsSous(texte, entete) {
  const lignes = texte.split('\n');
  const debut = lignes.indexOf(entete);
  if (debut === -1) return null;
  const rangs = [];
  for (let i = debut + 2; i < lignes.length && lignes[i].startsWith('|'); i++) rangs.push(lignes[i].slice(1, -1).split('|').map((c) => c.trim()));
  return rangs;
}

/** Les lignes des décisions ratifiées d'un CHANGELOG : leur lieu, « plan du jalon X » ou « pull request n° N », leur plan, leur texte. */
function lignesRatifiees(changelog) {
  return changelog.split('\n').flatMap((l) => {
    const m = DECIDEES.exec(l);
    if (!m) return [];
    return [{ lieu: m[1] !== undefined ? `plan du jalon ${m[1]}` : `pull request n° ${m[2]}`, plan: m[1] ?? null, texte: m[3] }];
  });
}

/** Les parenthèses de décision d'une ligne, « (A1, …) », chacune entière, parenthèses imbriquées comprises. */
function parenthesesDeDecision(texte) {
  const trouvees = [];
  for (const m of texte.matchAll(/\(([A-Z]\d+)[,)]/g)) {
    let profondeur = 0;
    let fin = m.index;
    for (; fin < texte.length; fin++) {
      if (texte[fin] === '(') profondeur++;
      else if (texte[fin] === ')' && --profondeur === 0) break;
    }
    trouvees.push({ id: m[1], parenthese: texte.slice(m.index, fin + 1) });
  }
  return trouvees;
}

/**
 * Le bilan de la trajectoire (D13.INV-8) : `docs/troisieme-ordre/bilan.md`, figé à un commit qu'il nomme en tête,
 * « > Bilan figé le AAAA-MM-JJ, au commit `<commit>` », un ancêtre du commit qui écrit cette ligne, ou de la branche
 * courante tant qu'elle n'est pas commitée, et daté au plus tôt du jour de ce commit. Ce qu'il cite du dépôt se
 * recalcule à ce commit : ses comptes, une ligne, une seule, « - Comptes du dépôt (commit `<commit>`) : … », celle
 * qu'écrit `depot --jusqua <commit> --ligne` ; ses couplages, les lignes du tableau de la section 10.8
 * d'`EVOLUTION.md` à ce commit, dans l'ordre, avec les mêmes preuves, le même statut et le même manque ; ses jalons,
 * chacun la fusion de sa pull request et celle de sa consignation, dans l'historique de ce commit en premier parent,
 * dans l'ordre de leur fusion, avec les points hors plan que le CHANGELOG de ce commit dit ratifiés ; ses décisions de
 * trajectoire, chacune `Rn` et le lieu qui la consigne, la ligne des décisions ratifiées d'un plan ou d'une pull
 * request, au CHANGELOG de ce commit, qui la marque, et toutes celles que ces lignes marquent ; ses choix contre la
 * recommandation, chacun une décision qu'une ligne de plan marque « contre la recommandation », et tous ceux-là.
 * Figé, il ne suit pas le dépôt : rien de ce qui vient après son commit ne le change. Sans bilan, rien n'est exigé ; sans
 * historique Git, sa forme seule se vérifie, `verifie` étant faux ; un clone superficiel est refusé.
 */
export function controlerBilan({ depot = RACINE } = {}) {
  const chemin = join(depot, ...BILAN.split('/'));
  if (!existsSync(chemin)) return { erreurs: [], present: false, verifie: true };
  const texte = lire(chemin);
  const lignes = texte.split('\n');
  const erreurs = [];
  const erreur = (message) => erreurs.push(`${BILAN} : ${message}`);
  const rang = lignes.findIndex((l) => BILAN_FIGE.test(l));
  const fige = rang === -1 ? null : BILAN_FIGE.exec(lignes[rang]);
  if (!fige) erreur('en-tête « > Bilan figé le AAAA-MM-JJ, au commit `<commit>` » attendu');
  else if (!COMMIT.test(fige[2])) erreur(`commit « ${fige[2]} », son empreinte, de 7 à 40 chiffres hexadécimaux`);
  const comptes = lignes.flatMap((l) => {
    const m = COMPTES_DU_BILAN.exec(l);
    return m ? [{ commit: m[1], texte: m[2] }] : [];
  });
  if (comptes.length !== 1) erreur(`${comptes.length} ligne${comptes.length > 1 ? 's' : ''} « Comptes du dépôt (commit …) », une seule attendue`);
  else if (fige && comptes[0].commit !== fige[2]) erreur(`comptes lus au commit ${comptes[0].commit}, le bilan étant figé au commit ${fige[2]}`);
  const couplages = rangsSous(texte, COUPLAGES_DU_BILAN);
  if (couplages === null) erreur(`tableau des couplages absent : en-tête « ${COUPLAGES_DU_BILAN} »`);
  const tableau = rangsSous(texte, JALONS_DU_BILAN);
  if (tableau === null) erreur(`tableau des jalons absent : en-tête « ${JALONS_DU_BILAN} »`);
  // La forme de chaque jalon, lisible sans historique.
  const jalons = [];
  for (const c of tableau ?? []) {
    const pr = /^n° (\d+)$/.exec(c[1] ?? '');
    const fusion = /^`([0-9a-f]{7,40})`$/.exec(c[2] ?? '');
    const consignation = /^n° (\d+), `([0-9a-f]{7,40})`$/.exec(c[3] ?? '');
    const horsPlan = /^(?:\d+|—)$/.test(c[4] ?? '') ? (c[4] === '—' ? null : Number(c[4])) : undefined;
    if (c.length !== 6 || !pr || !fusion || !consignation || horsPlan === undefined || c[5] === '') {
      erreur(`jalon « ${c[0]} » : six colonnes attendues, « n° N », « \`<commit>\` », « n° M, \`<commit>\` », les points hors plan, un nombre ou « — », et son apport`);
      continue;
    }
    jalons.push({ nom: c[0], pr: Number(pr[1]), fusion: fusion[1], consignation: Number(consignation[1]), fusionConsignation: consignation[2], horsPlan });
  }
  for (const c of couplages ?? []) if (c.length !== 5 || c[1] === '') erreur(`couplage « ${c[0]} » : cinq colonnes attendues, dont la boucle en bref`);
  const tableauDecisions = rangsSous(texte, DECISIONS_DU_BILAN);
  if (tableauDecisions === null) erreur(`tableau des décisions absent : en-tête « ${DECISIONS_DU_BILAN} »`);
  const decisions = [];
  for (const c of tableauDecisions ?? []) {
    if (c.length !== 4 || !/^R\d+$/.test(c[0]) || c[1] === '' || c[2] === '' || !/^(?:plan du jalon .+|pull request n° \d+)$/.test(c[3])) {
      erreur(`décision « ${c[0]} » : quatre colonnes attendues, « Rn », son objet, son choix et le lieu qui la consigne, « plan du jalon X » ou « pull request n° N »`);
      continue;
    }
    if (decisions.some((x) => x.id === c[0])) erreur(`décision « ${c[0]} » citée deux fois`);
    decisions.push({ id: c[0], lieu: c[3] });
  }
  const tableauChoix = rangsSous(texte, CHOIX_DU_BILAN);
  if (tableauChoix === null) erreur(`tableau des choix ${CONTRE} absent : en-tête « ${CHOIX_DU_BILAN} »`);
  const choix = [];
  for (const c of tableauChoix ?? []) {
    if (c.length !== 3 || c[0] === '' || !/^[A-Z]\d+$/.test(c[1]) || c[2] === '') {
      erreur(`choix « ${c[0]}, ${c[1]} » : trois colonnes attendues, le jalon de son plan, la décision et ce que le développeur a choisi`);
      continue;
    }
    if (choix.some((x) => x.plan === c[0] && x.id === c[1])) erreur(`choix « ${c[0]}, ${c[1]} » cité deux fois`);
    choix.push({ plan: c[0], id: c[1] });
  }
  const forme = { present: true, date: fige?.[1] ?? null, commit: fige?.[2] ?? null, couplages: couplages?.length ?? 0, jalons: jalons.length, decisions: decisions.length, choix: choix.length };
  if (!fige || !COMMIT.test(fige[2])) return { erreurs, ...forme, verifie: false };
  const commit = fige[2];
  const git = (...args) => execFileSync('git', args, { cwd: depot, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
      erreur('clone superficiel : l\'historique est tronqué, le bilan ne se recalcule pas ; extraire l\'historique entier');
      return { erreurs, ...forme, verifie: false };
    }
  } catch {
    return { erreurs, ...forme, verifie: false };
  }
  let tete;
  try {
    tete = git('rev-parse', '--verify', '--quiet', `${commit}^{commit}`).trim();
  } catch {
    erreur(`commit ${commit} introuvable dans l'historique`);
    return { erreurs, ...forme, verifie: true };
  }
  // Le commit qui écrit l'en-tête, lu par git blame ; pas encore commité, il se rapporte à la branche courante.
  let auteur = null;
  try {
    const b = git('blame', '--porcelain', '-L', `${rang + 1},${rang + 1}`, '--', BILAN).split(' ')[0];
    if (/^[0-9a-f]{40}$/.test(b) && !/^0+$/.test(b)) auteur = b;
  } catch {
    auteur = null;
  }
  try {
    execFileSync('git', ['merge-base', '--is-ancestor', tete, auteur ?? 'HEAD'], { cwd: depot, stdio: 'ignore' });
  } catch {
    const de = auteur === null ? 'de la branche courante' : `du commit qui l'écrit, ${auteur.slice(0, 7)}`;
    erreur(`le commit ${commit} n'est pas un ancêtre ${de} : le bilan se fige sur son historique`);
    return { erreurs, ...forme, verifie: true };
  }
  const jour = enUtc(git('show', '-s', '--format=%cI', tete).trim()).slice(0, 10);
  if (fige[1] < jour) erreur(`daté du ${fige[1]}, avant son commit ${commit}, du ${jour}`);
  // Ses comptes, recalculés à ce commit.
  const r = observerDepot({ depot, jusqua: commit });
  if (r.erreurs.length > 0) erreurs.push(...r.erreurs.map((e) => `${BILAN} : ${e}`));
  else if (comptes.length === 1 && comptes[0].texte !== ligneDesComptes(r.resume)) erreur(`les comptes cités diffèrent de ceux de l'historique au commit ${commit} ; recalculés : ${ligneDesComptes(r.resume)}`);
  // Ses couplages, ceux de la section 10.8 à ce commit.
  let viabilite = null;
  try {
    viabilite = rangsSous(git('show', `${tete}:${CONTRAT}`).replace(/^﻿/, '').replace(/\r\n/g, '\n'), VIABILITE);
  } catch {
    viabilite = null;
  }
  if (viabilite === null) erreur(`pas de tableau de viabilité dans ${CONTRAT}, section 10.8, au commit ${commit}`);
  else if (couplages !== null) {
    const noms = (rangs) => rangs.map((c) => `« ${c[0]} »`).join(', ');
    if (noms(couplages) !== noms(viabilite)) erreur(`couplages ${noms(couplages)} ; attendus, ceux de la section 10.8 au commit ${commit}, dans l'ordre : ${noms(viabilite)}`);
    else {
      for (const [i, c] of couplages.entries()) {
        for (const [k, champ] of [[2, 'ses preuves diffèrent'], [3, 'son statut diffère'], [4, 'ce qui lui manque diffère']]) {
          if (c[k] !== viabilite[i][k]) erreur(`couplage « ${c[0]} » : ${champ} de la section 10.8 au commit ${commit} : « ${viabilite[i][k]} »`);
        }
      }
    }
  }
  // Ses jalons : les fusions de l'historique de ce commit, en premier parent, dans l'ordre.
  const premiers = git('log', '--first-parent', '--format=%H%x09%s', tete).split('\n').filter(Boolean).reverse();
  const parEmpreinte = new Map(premiers.map((l, i) => [l.slice(0, 40), { i, sujet: l.slice(41) }]));
  const fusionDe = (court) => {
    try {
      return parEmpreinte.get(git('rev-parse', '--verify', '--quiet', `${court}^{commit}`).trim()) ?? null;
    } catch {
      return null;
    }
  };
  const parPr = new Map((r.pullRequests ?? []).map((x) => [x.pr, x]));
  let precedente = -1;
  for (const j of jalons) {
    const ou = `jalon « ${j.nom} »`;
    const f = fusionDe(j.fusion);
    const m = f === null ? null : FUSION_PR.exec(f.sujet);
    if (!m || Number(m[1]) !== j.pr) {
      erreur(`${ou} : le commit ${j.fusion} n'est pas la fusion de la pull request n° ${j.pr} dans l'historique au commit ${commit}, en premier parent`);
      continue;
    }
    const g = fusionDe(j.fusionConsignation);
    const mg = g === null ? null : FUSION_PR.exec(g.sujet);
    const n = mg === null ? null : CONSIGNATION.exec(mg[2]);
    if (!mg || Number(mg[1]) !== j.consignation || !n || Number(n[1]) !== j.pr) erreur(`${ou} : le commit ${j.fusionConsignation} n'est pas la fusion de la consignation n° ${j.consignation}, de branche docs/ratification-${j.pr}, dans l'historique au commit ${commit}`);
    if (f.i <= precedente) erreur(`${ou} : hors de l'ordre des fusions`);
    precedente = Math.max(precedente, f.i);
    const lu = parPr.get(j.pr)?.horsPlan ?? null;
    if (lu !== j.horsPlan) erreur(`${ou} : ${j.horsPlan ?? '—'} point${j.horsPlan > 1 ? 's' : ''} hors plan ; le CHANGELOG au commit ${commit} en dit ${lu ?? '—'}`);
  }
  // Ses décisions et ses choix contre la recommandation : ceux que le CHANGELOG de ce commit marque, tous ceux-là.
  let ratifiees = [];
  try {
    ratifiees = lignesRatifiees(git('show', `${tete}:CHANGELOG.md`).replace(/^\uFEFF/, '').replace(/\r\n/g, '\n'));
  } catch {
    ratifiees = [];
  }
  const marque = (id) => new RegExp(`(?:\\(|, )${id}\\)`);
  for (const x of decisions) {
    const lignesDuLieu = ratifiees.filter((r) => r.lieu === x.lieu);
    if (lignesDuLieu.length === 0) erreur(`décision « ${x.id} » : aucune ligne « Décisions ratifiées » de ${x.lieu} au CHANGELOG du commit ${commit}`);
    else if (!lignesDuLieu.some((r) => marque(x.id).test(r.texte))) erreur(`décision « ${x.id} » : la ligne de ${x.lieu}, au CHANGELOG du commit ${commit}, ne la marque pas`);
  }
  const marquees = [...new Set(ratifiees.flatMap((r) => [...r.texte.matchAll(/(?:\(|, )(R\d+)\)/g)].map((m) => m[1])))]
    .filter((id) => !decisions.some((x) => x.id === id))
    .sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));
  if (marquees.length > 0) {
    const s = marquees.length > 1 ? 's' : '';
    erreur(`décision${s} ${marquees.join(', ')}, marquée${s} au CHANGELOG du commit ${commit}, absente${s} du bilan`);
  }
  const contre = ratifiees.filter((r) => r.plan !== null).flatMap((r) => parenthesesDeDecision(r.texte).filter((p) => p.parenthese.includes(CONTRE)).map((p) => ({ plan: r.plan, id: p.id })));
  for (const x of choix) {
    if (!contre.some((y) => y.plan === x.plan && y.id === x.id)) erreur(`choix « ${x.plan}, ${x.id} » : la ligne du plan du jalon ${x.plan}, au CHANGELOG du commit ${commit}, ne le marque pas « ${CONTRE} »`);
  }
  const absents = contre.filter((y) => !choix.some((x) => x.plan === y.plan && x.id === y.id));
  if (absents.length > 0) {
    const s = absents.length > 1 ? 's' : '';
    erreur(`choix ${CONTRE} marqué${s} au CHANGELOG du commit ${commit}, absent${s} du bilan : ${absents.map((y) => `${y.plan}, ${y.id}`).join(' ; ')}`);
  }
  return { erreurs, ...forme, verifie: true };
}

const USAGE = [
  'Usage, depuis le clone :',
  '  node specs/observatoire/outils/observatoire.mjs inscrire --projet <dossier> [--essai]',
  '  node specs/observatoire/outils/observatoire.mjs relever',
  '  node specs/observatoire/outils/observatoire.mjs etat [--json | --ligne [--date AAAA-MM-JJ]]',
  '  node specs/observatoire/outils/observatoire.mjs confronter [--json]',
  '  node specs/observatoire/outils/observatoire.mjs proposer [--date AAAA-MM-JJ]',
  '  node specs/observatoire/outils/observatoire.mjs suivre [--json]',
  '  node specs/observatoire/outils/observatoire.mjs depot [--depuis AAAA-MM-JJ] [--jusqua <commit>] [--json | --ligne] [--direct]',
  '  node specs/observatoire/outils/observatoire.mjs ci importer <relevé> [--ajout] [--sortie <fichier>]',
  '  node specs/observatoire/outils/observatoire.mjs verifier',
].join('\n');

const OPTIONS = { inscrire: ['--projet', '--essai'], relever: [], etat: ['--json', '--ligne', '--date'], confronter: ['--json'], proposer: ['--date'], suivre: ['--json'], depot: ['--depuis', '--json', '--jusqua', '--ligne', '--direct'], ci: [], verifier: [] };
/** Une durée en secondes, lisible : secondes, minutes, ou heures à une décimale. */
const duree = (s) => (s < 60 ? `${s} s` : s < 3600 ? `${Math.round(s / 60)} min` : `${(s / 3600).toFixed(1).replace('.', ',')} h`);
const EFFETS = { observe: 'effet observé', 'non-observe': 'effet non observé', indecidable: 'indécidable, moins de vingt enveloppes d\'un côté' };
const VERDICTS_EN_CLAIR = { observe: 'effet observé', 'non-observe': 'effet non observé', contraire: 'effet contraire', indecidable: 'indécidable' };
const ECARTS = { 'a-jour': 'à jour', 'en-retard': 'en retard', inconnue: 'version inconnue du dépôt' };

/**
 * `ci importer <relevé> [--ajout] [--sortie <fichier>]` : traduit un relevé de la forge en export, hors ligne
 * (D13.INV-6) ; avec `--ajout`, ajoute ses pull requests à l'export existant, sans toucher aux autres (D13.INV-7).
 */
function importerEnLigne(reste, sortie, erreur, contexte) {
  const [action, releve, ...plus] = reste;
  let ajout = false;
  let fichier;
  for (let k = 0; k < plus.length; k++) {
    if (plus[k] === '--ajout' && !ajout) ajout = true;
    else if (plus[k] === '--sortie' && fichier === undefined && plus[k + 1] !== undefined && !plus[k + 1].startsWith('--')) fichier = plus[++k];
    else fichier = null;
  }
  if (action !== 'importer' || releve === undefined || releve.startsWith('--') || fichier === null) {
    erreur(USAGE);
    return 2;
  }
  const cible = fichier !== undefined ? resolve(fichier) : join(contexte.depot ?? RACINE, ...CI.split('/'));
  let ancien = null;
  if (ajout) {
    if (!existsSync(cible)) {
      erreur(`REFUS  --ajout : aucun export à compléter, ${cible} ; relever le dépôt en entier`);
      return 1;
    }
    const lu = lireExportCi(readFileSync(cible, 'utf8'), cible);
    if (lu.erreurs.length > 0) {
      for (const e of lu.erreurs) erreur(`REFUS  ${e}`);
      return 1;
    }
    ancien = lu.export;
  }
  const r = importerCi(resolve(releve));
  const a = r.erreurs.length > 0 || !ajout ? r : ajouterExportCi(ancien, r.export);
  if (a.erreurs.length > 0) {
    for (const e of a.erreurs) erreur(`REFUS  ${e}`);
    return 1;
  }
  mkdirSync(dirname(cible), { recursive: true });
  writeFileSync(cible, ecrireExportCi(a.export));
  const commits = r.export.pullRequests.flatMap((p) => p.commits);
  const refuses = commits.filter((c) => c.refus.length > 0).length;
  const quoi = ajout ? accord(r.export.pullRequests.length, 'pull request ajoutée', 'pull requests ajoutées') : accord(r.export.pullRequests.length, 'pull request fusionnée', 'pull requests fusionnées');
  sortie(`export des contrôles de la CI : ${quoi}, ${accord(commits.length, 'commit', 'commits')}, dont ${accord(commits.filter((c) => c.controles > 0).length, 'contrôlé', 'contrôlés')} et ${accord(refuses, 'refusé', 'refusés')}${ajout ? ` ; ${a.export.pullRequests.length} en tout` : ''} ; écrit dans ${cible}`);
  return 0;
}

/** L'état présent de la forge, au degré 2 de la règle « Local » : releve-ci.mjs, dans un processus à part (D13.INV-7). */
const RELEVE_CI = join(dirname(fileURLToPath(import.meta.url)), 'releve-ci.mjs');
function lireEnDirect(json) {
  const r = spawnSync(process.execPath, [RELEVE_CI, 'direct', ...(json ? ['--json'] : [])], { encoding: 'utf8' });
  return { code: r.status ?? 1, sortie: (r.stdout ?? '').trim(), erreur: (r.stderr ?? '').trim() };
}

/**
 * Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. `contexte` ne sert qu'à la
 * recette : il remplace le magasin et le dépôt par défaut.
 */
export function principal(argv, sortie = console.log, erreur = console.error, contexte = {}) {
  const [commande, ...reste] = argv;
  if (!(commande in OPTIONS)) {
    erreur(USAGE);
    return 2;
  }
  if (commande === 'ci') return importerEnLigne(reste, sortie, erreur, contexte);
  const options = {};
  for (let k = 0; k < reste.length; k++) {
    const o = reste[k];
    if (!OPTIONS[commande].includes(o)) {
      erreur(USAGE);
      return 2;
    }
    if (['--json', '--ligne', '--direct', '--essai'].includes(o)) options[o.slice(2)] = true;
    else if (reste[k + 1] === undefined) {
      erreur(USAGE);
      return 2;
    } else options[o.slice(2)] = reste[++k];
  }
  if (commande === 'inscrire' && options.projet === undefined) {
    erreur(USAGE);
    return 2;
  }
  const lieux = { magasin: contexte.magasin ?? magasinParDefaut(), depot: contexte.depot ?? RACINE };
  const rendre = (r) => {
    for (const a of r.avertissements ?? []) erreur(`ATTENTION  ${a}`);
    for (const e of r.erreurs ?? []) erreur(`REFUS  ${e}`);
    return (r.erreurs ?? []).length > 0 ? 1 : 0;
  };

  if (commande === 'inscrire' && options.essai) {
    const r = essayerInscription(options.projet, { magasin: lieux.magasin });
    if (r.erreurs.length === 0) {
      sortie(`essai d'inscription de ${r.chemin} : rien n'est inscrit`);
      for (const j of r.journaux) sortie(`  ${j.journal} : ${pluriel(j.enveloppes, 'enveloppe')} ; ${j.systemes.map((s) => `${s.nom} ${s.version}`).join(', ')}`);
      sortie(`  instance ${r.instance}, ${r.deja ? 'déjà inscrite' : 'pas encore inscrite'}`);
    }
    return rendre(r);
  }
  if (commande === 'inscrire') {
    const r = inscrire(options.projet, { magasin: lieux.magasin });
    if (r.erreurs.length === 0) sortie(r.deja ? `projet déjà inscrit, instance ${court(r.instance)}` : `projet inscrit, instance ${court(r.instance)} ; « relever » recopie son journal dans le magasin`);
    return rendre(r);
  }
  if (commande === 'relever') {
    const r = relever({ magasin: lieux.magasin });
    for (const x of r.releves) sortie(`${court(x.instance)}  ${x.journal} : ${pluriel(x.ajoutees, 'enveloppe')} relevée${x.ajoutees > 1 ? 's' : ''}, ${x.total} en tout`);
    if (r.releves.length === 0 && r.erreurs.length === 0) sortie('aucun journal relevé : inscrire d\'abord un projet qui exporte');
    return rendre(r);
  }
  if (commande === 'etat' && (options.date !== undefined && !options.ligne || options.ligne && options.json)) {
    erreur(USAGE);
    return 2;
  }
  if (commande === 'etat' && options.ligne) {
    const date = options.date ?? aujourdhui();
    if (!chaine(date, JOUR)) return rendre({ erreurs: [`date « ${date} » : AAAA-MM-JJ`] });
    const r = resumerInstances(lieux);
    if (r.erreurs.length === 0) sortie(ligneDesInstances(r.resume, date));
    return rendre(r);
  }
  if (commande === 'etat') {
    const r = etat(lieux);
    if (options.json) sortie(JSON.stringify(r, null, 2));
    else {
      sortie(`${pluriel(r.instances.length, 'instance')}, ${pluriel(r.ecartees, 'enveloppe')} écartée${r.ecartees > 1 ? 's' : ''} : système ou version inconnus du dépôt`);
      for (const i of r.instances) {
        sortie(`${i.instance}  ${pluriel(i.enveloppes, 'enveloppe')}, la dernière datée ${i.derniere} ; ${i.chemins.join(', ') || 'aucun projet inscrit'}`);
        for (const s of i.systemes) sortie(`  ${s.nom} ${s.derniere} : ${ECARTS[s.ecart]}${s.publiee && s.ecart !== 'a-jour' ? `, publiée ${s.publiee}` : ''}`);
      }
      const statuts = Object.entries(r.propositions).map(([k, n]) => `${k} ${n}`).join(' · ');
      sortie(`propositions du dépôt : ${statuts || 'aucune'}`);
    }
    return rendre(r);
  }
  if (commande === 'confronter') {
    const r = confronter(lieux);
    if (options.json) sortie(JSON.stringify(r, null, 2));
    else {
      sortie(`${pluriel(r.instances, 'instance')} confrontée${r.instances > 1 ? 's' : ''} : ${pluriel(r.candidats.length, 'candidat')}`);
      for (const c of r.candidats) {
        const systemes = PAR_REGLE.includes(c.sorte) ? `${c.invariant}, ${pluriel(c.systemes.length, 'système')}, ` : '';
        sortie(`  ${c.sorte}  ${c.systeme}, ${c.motif}${c.profondeur ? `, ${c.profondeur}` : ''} : ${systemes}${pluriel(c.instances, 'instance')}, ${pluriel(c.enveloppes, 'enveloppe')}`);
      }
      if (r.acceptable.length > 0) sortie(`acceptable : ${pluriel(r.acceptable.length, 'règle')} citée${r.acceptable.length > 1 ? 's' : ''} par des refus`);
      for (const a of r.acceptable) sortie(`  ${a.invariant} : ${a.refus} refus, ${pluriel(a.derogations, 'dérogation')}, ${a.fauxRefus} faux refus ; ${a.systemes.join(', ')} ; ${pluriel(a.instances, 'instance')}`);
      if (r.kits.length > 0) sortie('kits : des comptes, sans candidat');
      for (const k of r.kits) {
        const attente = [k.enAttente > 0 ? `${k.enAttente} en attente d'application` : '', k.nonNettoyes > 0 ? `${k.nonNettoyes} sans nettoyage déclaré` : ''].filter(Boolean).join(', ');
        sortie(`  ${k.systeme}, kit ${k.environnement === 'demo' ? 'démo' : k.environnement} : ${k.remis} remis, ${pluriel(k.valides, 'validé')}, ${pluriel(k.appliques, 'appliqué')}, ${pluriel(k.echecs, 'échec')}, ${pluriel(k.retoursArriere, 'défait')}${attente ? ` ; ${attente}` : ''} ; ${pluriel(k.instances, 'instance')}`);
      }
      if (r.signaux.length > 0) sortie(`signaux des points de validation : un candidat « signal » au-delà de son seuil, sur ${SEUIL_DECISIONS} décisions d'une instance`);
      for (const s of r.signaux) {
        const delais = s.delaiMedian === null ? 'aucun délai' : `délai médian ${duree(s.delaiMedian)}, maximal ${duree(s.delaiMax)}`;
        sortie(`  ${s.systeme}, point ${s.point} : ${pluriel(s.presentes, 'présentation')}, ${pluriel(s.retenues, 'retenue')}, ${pluriel(s.amendees, 'amendée')}, ${pluriel(s.refusees, 'refusée')}, ${s.enAttente} en attente ; ${delais} ; ${pluriel(s.instances, 'instance')}`);
      }
      if (r.revisions.length > 0) sortie('révisions des constitutions : des comptes, sans candidat');
      for (const v of r.revisions) {
        sortie(`  ${v.systeme} : ${pluriel(v.publications, 'publication')}, ${pluriel(v.premieres, 'première')}, ${pluriel(v.neutres, 'neutre')}, ${pluriel(v.renforcements, 'renforcement')}, ${pluriel(v.relachements, 'relâchement')} de ${pluriel(v.entreesRelachees, 'entrée')} ; ${pluriel(v.examens, 'examen')} : ${pluriel(v.favorables, 'favorable')}, ${pluriel(v.reserves, 'réservé')}, ${pluriel(v.defavorables, 'défavorable')} ; ${pluriel(v.instances, 'instance')}`);
      }
      if (r.campagnes.length > 0) sortie('campagnes de mesure de l\'orchestrateur : un candidat « valeur » par verdict sans effet observé');
      for (const c of r.campagnes) {
        const indicateur = (i) => (c[i] ? `${i} ${VERDICTS_EN_CLAIR[c[i].verdict]}${c[i].paires === null ? '' : `, ${pluriel(c[i].paires, 'paire')}`}` : `${i} sans verdict`);
        sortie(`  ${c.instance}:${c.campagne}, méthode ${c.methode} : ${pluriel(c.evaluations, 'ticket')} évalué${c.evaluations > 1 ? 's' : ''} ; ${indicateur('Q')} ; ${indicateur('R')}`);
      }
      if (r.instances < SEUIL_INSTANCES) sortie(`moins de ${SEUIL_INSTANCES} instances : aucune récurrence ni règle trop large possible ; seuls remontent les retours, les invariants relevés par deux systèmes, les valeurs sans effet observé et les signaux au-delà de leur seuil`);
    }
    return rendre(r);
  }
  if (commande === 'proposer') {
    const r = proposer({ ...lieux, ...(options.date ? { date: options.date } : {}) });
    for (const f of r.ecrites) sortie(`écrite : ${f} ; à relire, compléter et apporter par une pull request`);
    for (const i of r.ignorees) sortie(`ignorée : ${i.candidat}, ${i.raison}`);
    if (r.ecrites.length === 0 && r.ignorees.length === 0 && r.erreurs.length === 0) sortie('aucun candidat : rien à proposer');
    return rendre(r);
  }
  if (commande === 'depot') {
    // --ligne : la ligne qu'un plan cite au CHANGELOG, sur tout l'historique jusqu'au commit lu (D13.INV-4).
    if (options.ligne && (options.json || options.depuis !== undefined)) {
      erreur(USAGE);
      return 2;
    }
    // --direct : l'état présent de la forge, jamais cité ni lu à un commit passé (degré 2, D13.INV-7).
    if (options.direct && (options.ligne || options.jusqua !== undefined)) {
      erreur(USAGE);
      return 2;
    }
    const r = observerDepot({ depot: lieux.depot, depuis: options.depuis, jusqua: options.jusqua });
    if (r.erreurs.length > 0) return rendre(r);
    // L'état présent, par releve-ci.mjs, dans un processus à part ; `contexte.direct` ne sert qu'à la recette.
    const enDirect = options.direct ? (contexte.direct ?? lireEnDirect)(options.json === true) : null;
    let etatDirect;
    if (enDirect && enDirect.code === 0 && options.json) {
      try {
        etatDirect = JSON.parse(enDirect.sortie);
      } catch {
        enDirect.code = 1;
        enDirect.erreur = 'releve-ci.mjs direct : un état JSON attendu';
      }
    }
    if (options.ligne) {
      // Un historique tronqué donnerait des comptes faux : la ligne qu'un plan cite ne s'écrit que sur l'historique entier.
      if (r.avertissements.length > 0) return rendre({ erreurs: r.avertissements.map((a) => `${a} ; la ligne qu'un plan cite demande l'historique entier`) });
      const commit = r.jusqua ?? execFileSync('git', ['rev-parse', '--short=7', 'HEAD'], { cwd: lieux.depot, encoding: 'utf8' }).trim();
      sortie(`- Comptes lus avant le plan (commit \`${commit}\`) : ${ligneDesComptes(r.resume)}`);
    } else if (options.json) sortie(JSON.stringify(etatDirect === undefined ? r : { ...r, direct: etatDirect }, null, 2));
    else {
      const x = r.resume;
      const h = (s) => (s === null ? '—' : duree(s));
      sortie(`dépôt : ${accord(x.pullRequests, 'pull request fusionnée', 'pull requests fusionnées')}${r.depuis ? ` depuis le ${r.depuis}` : ''}${r.jusqua ? ` jusqu'au commit ${r.jusqua}` : ''}, hors consignations`);
      sortie(`  délai du premier commit à la fusion : médiane ${h(x.delai.mediane)}, maximum ${h(x.delai.maximum)}`);
      sortie(`  reprises : ${accord(x.reprises.pullRequests, 'pull request reprise', 'pull requests reprises')}, ${accord(x.reprises.commits, 'commit de plus', 'commits de plus')}`);
      sortie(`  points hors plan ratifiés : ${x.horsPlan.points}${x.horsPlan.mediane === null ? '' : `, médiane ${x.horsPlan.mediane}`}, lus sur ${x.horsPlan.lisibles} des ${accord(x.horsPlan.lignes, 'ligne « Décisions ratifiées »', 'lignes « Décisions ratifiées »')}`);
      sortie(`  consignations : ${x.consignation.nombre}, délai médian ${h(x.consignation.mediane)}, maximum ${h(x.consignation.maximum)} ; en attente : ${x.consignation.enAttente.length > 0 ? x.consignation.enAttente.map((n) => `#${n}`).join(', ') : 'aucune'}`);
      const c = x.refusCi;
      if (typeof c !== 'object') sortie(`  refus de la CI : non mesurés, aucun export ${CI} ${r.jusqua ? 'au commit lu' : 'dans le clone'}`);
      else {
        const liste = (ns) => (ns.length > 0 ? ns.map((n) => `#${n}`).join(', ') : 'aucune');
        sortie(`  refus de la CI : ${accord(c.commits.refuses, 'commit refusé', 'commits refusés')} sur ${c.commits.controles} contrôlé${c.commits.controles > 1 ? 's' : ''}, ${c.commits.sansControle} sans contrôle, dans ${c.refusees.length} des ${accord(c.pullRequests, 'pull request relevée', 'pull requests relevées')}${c.refusees.length > 0 ? ` : ${liste(c.refusees)}` : ''} ; fusion malgré un refus : ${liste(c.fusionsMalgreRefus)} ; non relevées : ${liste(c.nonRelevees)}`);
        if (c.controles.length > 0) sortie(`  contrôles qui refusent : ${c.controles.map((k) => `${k.nom} ${k.refus}`).join(', ')}`);
      }
      const p = x.plafond;
      if (p) sortie(`  plafond des jalons, ${PLAFOND.points} points hors plan et ${PLAFOND.lignes} lignes relisibles : ${accord(p.declarees, 'pull request déclarée', 'pull requests déclarées')} et consignée${p.declarees > 1 ? 's' : ''} ; au-delà : ${p.auDela.length > 0 ? p.auDela.map((y) => `#${y.pr}, ${y.points === null ? '? points' : accord(y.points, 'point', 'points')}, ${accord(y.lignes, 'ligne', 'lignes')}${y.revise ? ', plan révisé' : ''}`).join(' ; ') : 'aucune'}`);
      const q = x.cascades;
      if (q) sortie(`  correctifs de références : ${q.versions}, ${accord(q.sections, 'section du CHANGELOG les nomme', 'sections du CHANGELOG les nomment')}`);
      if (enDirect && enDirect.code === 0) sortie(enDirect.sortie);
    }
    const code = rendre(r);
    if (enDirect && enDirect.code !== 0) {
      for (const l of (enDirect.erreur || 'releve-ci.mjs direct a échoué').split('\n')) erreur(/^REFUS {2}/.test(l) ? l.replace(/^REFUS {2}/, 'REFUS  en direct : ') : `REFUS  en direct : ${l}`);
      return 1;
    }
    return code;
  }
  if (commande === 'suivre') {
    const r = suivre(lieux);
    if (options.json) sortie(JSON.stringify(r, null, 2));
    else {
      if (r.suivis.length === 0) sortie('aucune proposition dans le dépôt');
      for (const s of r.suivis) {
        let mesure = '';
        if (s.effet && s.sorte === 'valeur') {
          mesure = s.campagne
            ? ` : ${EFFETS[s.effet]}, premier verdict décisif ${s.campagne.reference}, ${VERDICTS_EN_CLAIR[s.campagne.verdict]}, ${pluriel(s.campagne.paires ?? 0, 'paire')}, méthode ${s.campagne.methode}`
            : ' : indécidable, aucune campagne close d\'au moins dix paires sur une version qui la porte';
        } else if (s.effet && s.sorte === 'signal') {
          const m = (x) => (s.motif === 'signal-point-v2' ? `${x.amendees} amendées ou refusées sur ${pluriel(x.decisions, 'décision')}` : `délai médian ${x.mediane === null ? '—' : duree(x.mediane)} sur ${pluriel(x.decisions, 'décision')}`);
          mesure = ` : ${EFFETS[s.effet]} (avant : ${m(s.avant)} ; après : ${m(s.apres)})`;
        } else if (s.effet) mesure = ` : ${EFFETS[s.effet]} (avant ${s.avant.motif}/${s.avant.enveloppes}, après ${s.apres.motif}/${s.apres.enveloppes})`;
        sortie(`${s.statut}${s.version ? ` en ${s.version}` : ''}  ${s.fichier}${mesure}`);
      }
    }
    return rendre(r);
  }
  const erreurs = verifier(lieux);
  if (erreurs.length > 0) {
    for (const e of erreurs) erreur(`ALTÉRÉ  ${e}`);
    return 1;
  }
  sortie('magasin, propositions et examens intacts');
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
