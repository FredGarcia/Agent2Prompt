#!/usr/bin/env node
// Export des registres et des campagnes de l'orchestrateur C7E vers le socle d'observation (orchestrateur-c7e, D12,
// depuis 3.7.0, les campagnes depuis 3.10.0, les refus et les kits depuis 3.11.0 ; socle-observation 1.8.0). Il se lance depuis le clone du dépôt
// Agent2Prompt ; l'IA de l'orchestrateur ne l'exécute pas d'elle-même : elle en donne la commande au développeur.
//
// L'export ne lit que ce qui est commité dans le projet, sans rien modifier : le registre des concepts,
// docs/c7e/concepts.json, dans son historique Git, au premier parent de la branche courante, le registre des
// écarts, docs/c7e/registre-ecarts.md, refus de la garde et réponses compris, le registre des kits,
// docs/c7e/registre-kits.md, et les campagnes de mesure, docs/c7e/campagnes/, à leur dernier commit.
// Chaque événement du premier, entrée proposée, promotion ou retrait, chaque ligne décidée du second, chaque étape
// d'un kit et, d'une campagne close, chaque indicateur défini d'une évaluation et chaque verdict deviennent une
// enveloppe socle-observation.enveloppe/1, selon les correspondances du socle (sections 6.3, 6.4, 6.9 et 6.10) et les précisions
// du module observation de l'orchestrateur, ajoutée au journal d'enveloppes de l'orchestrateur,
// docs/c7e/observations-orchestrateur-c7e.jsonl :
// en ajout seul, chaque ligne chaînée à l'empreinte de la précédente, la tête docs/c7e/observations-orchestrateur-c7e.tete
// portant le numéro et l'empreinte de la dernière (SO2). Aucun texte ne sort, et toute référence du projet sort par
// son empreinte salée (SO3) : le sel de l'instance, partagé avec les autres systèmes qui exportent dans le projet, est
// gardé dans son répertoire Git commun, <git-common-dir>/agent2prompt/sel ; il n'est jamais versionné, affiché ni
// exporté. Un enregistrement déjà exporté ne l'est pas deux fois ; une ligne d'un registre, un historique ou une
// campagne réécrits depuis leur export, comme une enveloppe mal formée, une campagne fautive, une réponse qui ne vise
// pas un refus ou une étape de kit hors de son ordre, arrêtent l'export, sans rien écrire. Une campagne en cours ne sort pas : rien de ses signes avant sa clôture. L'outil ne commite rien.
//
// Usage :
//   node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs exporter [--projet <dossier>]
//   node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs verifier [--projet <dossier>]
//   node <dépôt>/specs/orchestrateur-c7e/outils/observation.mjs etat [--projet <dossier>] [--json]
// <dossier> : la racine du projet, dépôt Git, par défaut le dossier courant. Codes de sortie : 0 ; 1 pour un refus
// ou un journal altéré ; 2 pour un usage incorrect. Node 20 ou plus récent, modules natifs uniquement.

import { createHash, randomBytes } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CAMPAGNES, FORMAT_EVALUATION, FORMAT_RESULTAT, RESULTAT, campagnes, indicateurs, lireCampagne, mesurer, milliemes, verifier as verifierCampagne } from './campagne.mjs';
import { verifierDepotDeTickets } from './depots.mjs';
import { ETAPES, REGLE_DU_DEPOT, ecartDOrdre } from './noyau.mjs';

export { ETAPES, REGLE_DU_DEPOT, ecartDOrdre } from './noyau.mjs';

export const SCHEMA = 'socle-observation.enveloppe/1';
export const JOURNAL = 'docs/c7e/observations-orchestrateur-c7e.jsonl';
export const TETE = 'docs/c7e/observations-orchestrateur-c7e.tete';
export const CONCEPTS = 'docs/c7e/concepts.json';
export const ECARTS = 'docs/c7e/registre-ecarts.md';
export const FORMAT_CONCEPTS = 'orchestrateur.concepts/1';
export const FORMAT_ECARTS = 'orchestrateur.ecarts/1';
export const KITS = 'docs/c7e/registre-kits.md';
export const FORMAT_KITS = 'orchestrateur.kits/1';
export const SEL = 'agent2prompt/sel'; // sous le répertoire Git commun du projet, partagé par les systèmes de l'instance
export const SYSTEME = 'orchestrateur-c7e';
export const SECOND_ORDRE = '[É7-C7E]'; // marque d'un commit de second ordre (section 4 de l'orchestrateur)
export const LIGNE_D_EXEMPLE = 'EX-001'; // ticket de la ligne d'exemple du modèle du registre des écarts
const SUJET_AGENT = `agent:${SYSTEME}`;
const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const RACINE = join(SPEC, '..', '..');

// ---- Schéma fermé de l'enveloppe (socle, section 3.1), pour les formats de l'orchestrateur ----

export const CHAMPS_ENVELOPPE = ['schema', 'numero', 'date', 'systeme', 'instance', 'ordre', 'niveau', 'type', 'motif', 'sujet', 'source', 'precedent', 'nature', 'profondeur', 'cible', 'invariant', 'ancre', 'preuve', 'decision', 'mesure'];
export const REQUIS_ENVELOPPE = CHAMPS_ENVELOPPE.slice(0, CHAMPS_ENVELOPPE.indexOf('precedent') + 1);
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
const NIVEAUX_DE = { OC1: ['N1', 'humain'], OC2: ['N2', 'N3', 'humain'], OC3: [] };
// Formats, natures et sujets que produisent les correspondances de l'orchestrateur : registres (socle, sections 6.3
// et 6.4) et campagnes de mesure (section 6.9, depuis 3.10.0).
const FORMATS_REGISTRES = [FORMAT_CONCEPTS, FORMAT_ECARTS, FORMAT_KITS];
export const FORMATS_CAMPAGNE = [FORMAT_EVALUATION, FORMAT_RESULTAT];
const FORMATS = [...FORMATS_REGISTRES, ...FORMATS_CAMPAGNE];
export const GARDES = ['commandes', 'ecriture', 'perimetre', 'lecons'];
const NATURES = ['proposed', 'experimental', 'validated', 'retire', 'respecter', 'derogation', ...GARDES, 'faux-refus', 'remis', 'validation', 'applique', 'echec', 'retour-arriere'];
const SUJETS = [SUJET_AGENT, 'developpeur', 'referent'];
const MOTIFS_CAMPAGNE = { Q: 'valeur-q', R: 'valeur-r' };
const CONDITIONS = ['avec', 'sans'];
const VERDICTS = ['observe', 'non-observe', 'contraire', 'indecidable'];
// Sujet d'une évaluation, selon son évaluateur, et le niveau qui va avec.
const EVALUATEURS = { evaluateur: 'humain', 'observateur-externe': 'N3' };

const MOTIF = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const EMPREINTE = /^[0-9a-f]{64}$/;
const INVARIANT = /^[a-z][a-z0-9-]*:(?:D|SC|SO|SA)\d+\.INV-\d+$/;
const ID_CONCEPT = /^C_([A-Z0-9]+(?:_[A-Z0-9]+)*)_(\d{3})$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const NOM = /^[a-z][a-z0-9-]*$/;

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
const cleSource = (s) => `${s.format}|${s.journal ?? ''}|${s.numero}`;
/** Clé d'une enveloppe dans le journal : sa source ; et son motif pour une évaluation, dont les deux indicateurs partagent la source. */
const cleDe = (x) => (FORMATS_CAMPAGNE.includes(x.source?.format) ? `${cleSource(x.source)}|${x.motif}` : cleSource(x.source));
const estDeCampagne = (cle) => FORMATS_CAMPAGNE.some((f) => cle.startsWith(`${f}|`));
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const sha256 = (texte) => createHash('sha256').update(texte, 'utf8').digest('hex');
/** Empreinte salée d'une référence propre à l'instance (socle, section 5.1). */
export const empreinteSalee = (sel, reference) => sha256(`${sel}:${reference}`);

/** Version de la spécification qui exporte, celle de son manifeste. */
export function versionDuSysteme() {
  return JSON.parse(lire(join(SPEC, 'manifest.json'))).version;
}

/** Identifiants du registre de départ (section 7.2 du point d'entrée) : seuls à sortir en clair. */
export function conceptsDeDepart() {
  const texte = lire(join(SPEC, 'SKILL.md'));
  const bloc = /Registre de départ[\s\S]*?```json\n([\s\S]*?)\n```/.exec(texte);
  return new Set(bloc ? JSON.parse(bloc[1]).concepts.map((c) => c.id) : []);
}

/** Invariants définis dans le dépôt, préfixés par leur spécification : `java:D4.INV-1`. */
export function invariantsDuDepot(depot = RACINE) {
  const ids = new Set();
  const specs = join(depot, 'specs');
  for (const nom of existsSync(specs) ? readdirSync(specs) : []) {
    const entree = join(specs, nom, 'SKILL.md');
    if (!existsSync(entree)) continue;
    for (const [, id] of lire(entree).matchAll(/\*\*((?:D|SC|SO|SA)\d+\.INV-\d+)\*\*/g)) ids.add(`${nom}:${id}`);
  }
  return ids;
}

/** Forme canonique d'une enveloppe : les champs dans l'ordre du socle, ceux des objets imbriqués aussi. */
export function canonique(x) {
  const o = {};
  for (const k of CHAMPS_ENVELOPPE) {
    if (x[k] === undefined) continue;
    o[k] = OBJETS[k] && estObjet(x[k]) ? choisir(x[k], OBJETS[k].cles) : x[k];
  }
  return o;
}

export const ligneDe = (x) => JSON.stringify(canonique(x));

/**
 * Écarts d'une enveloppe au schéma fermé du socle (SO1.INV-1), à sa table des ordres et des niveaux (SO1.INV-2)
 * et à la minimisation (SO3.INV-1, SO3.INV-2), pour les formats de l'orchestrateur : rien que des valeurs de
 * listes fermées, des motifs, des numéros, des identifiants d'invariants du dépôt, des identifiants du registre de
 * départ et des empreintes.
 */
export function controlerEnveloppe(x, { depart = conceptsDeDepart() } = {}) {
  if (!estObjet(x)) return ['objet JSON attendu'];
  const err = [];
  for (const k of Object.keys(x)) if (!CHAMPS_ENVELOPPE.includes(k)) err.push(`champ inconnu ${k}`);
  for (const k of REQUIS_ENVELOPPE) if (!(k in x)) err.push(`champ requis absent ${k}`);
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
  if (!chaine(x.systeme.nom, NOM)) err.push(`systeme.nom « ${x.systeme.nom} » : le nom d'une spécification du dépôt`);
  if (!chaine(x.systeme.version, VERSION)) err.push(`systeme.version « ${x.systeme.version} » : une version x.y.z`);
  if (!chaine(x.instance, EMPREINTE)) err.push('instance : l\'empreinte SHA-256 du sel de l\'instance');
  for (const k of ['ordre', 'niveau', 'type']) dansLaListe(k, x[k], LISTES[k]);
  if (!chaine(x.motif, MOTIF)) err.push(`motif « ${x.motif} » : minuscules et tirets`);
  dansLaListe('source.format', x.source.format, FORMATS);
  const campagne = FORMATS_CAMPAGNE.includes(x.source.format);
  if (campagne) err.push(...ecartsDeCampagne(x));
  else {
    dansLaListe('sujet', x.sujet, SUJETS);
    if (x.source.journal !== undefined) err.push('source.journal : absent, chaque registre est seul de son format dans une instance');
    if (x.nature !== undefined) dansLaListe('nature', x.nature, NATURES);
    if (x.ancre !== undefined && x.ancre.nature === 'campagne') err.push('ancre.nature « campagne » : seulement pour une enveloppe de campagne');
    if (x.mesure !== undefined) err.push('mesure : aucune correspondance des registres de l\'orchestrateur n\'en porte');
  }
  if (!entier(x.source.numero)) err.push(`source.numero ${JSON.stringify(x.source.numero)} : un entier, à partir de 1`);
  if (x.precedent !== null && !chaine(x.precedent, EMPREINTE)) err.push('precedent : une empreinte SHA-256, ou null pour la première ligne');
  for (const k of ['profondeur', 'cible']) if (x[k] !== undefined) dansLaListe(k, x[k], LISTES[k]);
  if (x.invariant !== undefined && !chaine(x.invariant, INVARIANT)) err.push(`invariant « ${x.invariant} » : l'identifiant d'un invariant du dépôt, préfixé par sa spécification`);
  if (x.ancre !== undefined) {
    dansLaListe('ancre.nature', x.ancre.nature, LISTES.ancre);
    if (!chaine(x.ancre.ref, EMPREINTE) && !(x.ancre.nature === 'concept' && depart.has(x.ancre.ref))) err.push('ancre.ref : une empreinte salée, ou l\'identifiant d\'un concept du registre de départ');
  }
  if (x.preuve !== undefined) err.push('preuve : aucune correspondance de l\'orchestrateur n\'en porte');
  if (x.decision !== undefined) {
    dansLaListe('decision.valeur', x.decision.valeur, LISTES.decision);
    if (!entier(x.decision.vise) || (entier(x.numero) && x.decision.vise >= x.numero)) err.push('decision.vise : le numéro d\'une enveloppe antérieure');
  }
  if (LISTES.ordre.includes(x.ordre) && LISTES.niveau.includes(x.niveau) && !NIVEAUX_DE[x.ordre].includes(x.niveau)) {
    err.push(`niveau ${x.niveau} avec l'ordre ${x.ordre} : N1 va avec OC1, N2 et N3 avec OC2, humain avec OC1 ou OC2, et aucun système n'émet OC3`);
  }
  return err;
}

/**
 * Écarts d'une enveloppe de campagne à la correspondance du socle, section 6.9 : une observation OC2 ; pour une
 * évaluation, de nature sa condition, au sujet de son évaluateur et à son niveau, cible instance, mesure en millièmes ;
 * pour un verdict, de nature son verdict, de l'orchestrateur au niveau N2, cible specification, mesure des paires
 * évaluées, numéro 1 pour Q, 2 pour R ; motif valeur-q ou valeur-r ; ancre la campagne, qui est aussi son journal ;
 * ni invariant, ni décision, ni profondeur.
 */
function ecartsDeCampagne(x) {
  const err = [];
  const evaluation = x.source.format === FORMAT_EVALUATION;
  if (x.type !== 'observation' || x.ordre !== 'OC2') err.push('une enveloppe de campagne est une observation, à l\'ordre OC2');
  if (!Object.values(MOTIFS_CAMPAGNE).includes(x.motif)) err.push(`motif « ${x.motif} » : valeur-q ou valeur-r, pour une campagne`);
  if (!chaine(x.source.journal, EMPREINTE)) err.push('source.journal : l\'empreinte salée du nom de la campagne');
  if (x.ancre?.nature !== 'campagne' || x.ancre?.ref !== x.source.journal) err.push('ancre : la campagne, { nature: campagne, ref : l\'empreinte salée de son nom, celle du journal }');
  for (const k of ['invariant', 'decision', 'profondeur']) if (x[k] !== undefined) err.push(`${k} : aucune enveloppe de campagne n'en porte`);
  const mesure = estObjet(x.mesure) ? x.mesure : {};
  if (evaluation) {
    if (!CONDITIONS.includes(x.nature)) err.push(`nature « ${x.nature} » : la condition d'une évaluation, avec ou sans`);
    if (!(x.sujet in EVALUATEURS)) err.push(`sujet « ${x.sujet} » : evaluateur, une personne, ou observateur-externe, un modèle`);
    else if (x.niveau !== EVALUATEURS[x.sujet]) err.push(`niveau ${x.niveau} : ${EVALUATEURS[x.sujet]} pour le sujet ${x.sujet}`);
    if (x.cible !== 'instance') err.push('cible : instance, pour une évaluation');
    if (mesure.nom !== 'milliemes' || !Number.isInteger(mesure.valeur) || mesure.valeur < 0 || mesure.valeur > 1000) err.push('mesure : { nom: milliemes, valeur : un entier de 0 à 1000 }');
  } else {
    if (!VERDICTS.includes(x.nature)) err.push(`nature « ${x.nature} » : un verdict, ${VERDICTS.join(', ')}`);
    if (x.sujet !== SUJET_AGENT || x.niveau !== 'N2') err.push(`sujet et niveau : ${SUJET_AGENT}, N2, pour un verdict`);
    if (x.cible !== 'specification') err.push('cible : specification, pour un verdict');
    if (mesure.nom !== 'paires-evaluees' || !Number.isInteger(mesure.valeur) || mesure.valeur < 0) err.push('mesure : { nom: paires-evaluees, valeur : un entier positif ou nul }');
    if (x.source.numero !== (x.motif === MOTIFS_CAMPAGNE.Q ? 1 : 2)) err.push('source.numero : 1 pour le verdict de Q, 2 pour celui de R');
  }
  return err;
}

// ---- Git ----

function git(projet, ...args) {
  return execFileSync('git', args, { cwd: projet, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
}

/** Répertoire Git commun du projet, partagé par ses worktrees ; null hors d'un dépôt Git. */
export function repertoireGitCommun(projet = '.') {
  const essayer = (...args) => {
    try {
      return git(projet, ...args).trim();
    } catch {
      return null;
    }
  };
  const absolu = essayer('rev-parse', '--path-format=absolute', '--git-common-dir');
  if (absolu && !absolu.includes('\n') && isAbsolute(absolu) && existsSync(absolu)) return absolu;
  const relatif = essayer('rev-parse', '--git-common-dir'); // Git antérieur à 2.31
  if (!relatif || relatif.includes('\n')) return null;
  const chemin = resolve(projet, relatif);
  return existsSync(chemin) ? chemin : null;
}

/** Contenu commité d'un fichier à une révision ; null s'il n'y est pas. */
function contenuA(projet, revision, chemin) {
  try {
    return git(projet, 'show', `${revision}:${chemin}`).replace(/^﻿/, '').replace(/\r\n/g, '\n');
  } catch {
    return null;
  }
}

const dateUtc = (secondes) => new Date(Number(secondes) * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z');

// ---- Registre des concepts : événements lus dans l'historique Git ----

const domaineDe = (id) => {
  const m = ID_CONCEPT.exec(id);
  return m ? m[1].toLowerCase().replace(/_/g, '-') : 'inconnu';
};

/** Entrées d'un état commité du registre des concepts, identifiant → statut ; null s'il est absent ou illisible. */
function registreA(projet, revision) {
  const texte = contenuA(projet, revision, CONCEPTS);
  if (texte === null) return null;
  try {
    const lu = JSON.parse(texte);
    if (!estObjet(lu) || !Array.isArray(lu.concepts)) return null;
    return new Map(lu.concepts.filter((c) => estObjet(c) && typeof c.id === 'string').map((c) => [c.id, c.status]));
  } catch {
    return null;
  }
}

/**
 * Le commit de second ordre est-il celui qui a ajouté l'entrée ? Le commit de la branche d'intégration apporte,
 * seul, ou avec la branche qu'il fusionne, les commits qui ont changé le registre depuis son premier parent : celui
 * qui ajoute l'entrée est le premier d'entre eux où elle figure, au statut `proposed`. Il est de second ordre quand
 * son message porte la marque `[É7-C7E]` (section 4 de l'orchestrateur).
 */
function ajouteeAuSecondOrdre(projet, commit, parent, id) {
  let apportes = [];
  try {
    apportes = git(projet, 'log', '--reverse', '--format=%H', parent ? `${parent}..${commit}` : commit, '--', CONCEPTS).split('\n').filter(Boolean);
  } catch {
    apportes = [];
  }
  const qui = apportes.find((k) => registreA(projet, k)?.get(id) === 'proposed') ?? commit;
  return git(projet, 'log', '-1', '--format=%B', qui).includes(SECOND_ORDRE);
}

// ---- Point de reprise (D14.INV-4, depuis 3.12.0) ----

export const REPRISE = 'docs/c7e/reprise.json';
export const FORMAT_REPRISE = 'orchestrateur-c7e.reprise/1';

/** Écarts d'un point de reprise à son format fermé : { format, depuis: { depot, commit }, concepts }. */
export function ecartsDeReprise(x) {
  if (!estObjet(x)) return [`${REPRISE} : objet JSON attendu`];
  const e = [];
  for (const k of Object.keys(x)) if (!['format', 'depuis', 'concepts'].includes(k)) e.push(`${REPRISE} : clé inconnue ${k}`);
  if (x.format !== FORMAT_REPRISE) e.push(`${REPRISE} : format « ${x.format} », attendu ${FORMAT_REPRISE}`);
  if (!estObjet(x.depuis) || Object.keys(x.depuis).length !== 2 || typeof x.depuis.depot !== 'string' || !/^[0-9a-f]{40}(?:[0-9a-f]{24})?$/.test(x.depuis.commit ?? '')) e.push(`${REPRISE} : depuis, { depot, commit } : le nom du dépôt de l'application et son commit repris, en entier`);
  if (!Number.isInteger(x.concepts) || x.concepts < 0) e.push(`${REPRISE} : concepts, le nombre des événements du registre des concepts lus dans l'historique du dépôt de l'application`);
  return e;
}

/**
 * Le point de reprise du dépôt de tickets : le premier commit, au premier parent de la branche courante, qui porte
 * docs/c7e/reprise.json, et ce fichier tel qu'il l'a écrit ; null sans reprise ; { erreur } s'il est illisible.
 */
export function pointDeReprise(projet = '.') {
  let premiers = [];
  try {
    premiers = git(projet, 'log', '--first-parent', '--reverse', '--format=%H', 'HEAD', '--', REPRISE).split('\n').filter(Boolean);
  } catch {
    return null;
  }
  if (premiers.length === 0) return null;
  let x;
  try {
    x = JSON.parse(contenuA(projet, premiers[0], REPRISE));
  } catch (err) {
    return { erreur: `${REPRISE} illisible au commit ${premiers[0].slice(0, 12)} : ${err.message}` };
  }
  const e = ecartsDeReprise(x);
  return e.length > 0 ? { erreur: e.join(' ; ') } : { commit: premiers[0], concepts: x.concepts, depuis: x.depuis };
}

/**
 * Événements du registre des concepts, dans l'ordre de l'historique : au premier parent de la branche courante, la
 * branche d'intégration du dépôt de tickets, chaque commit qui change le fichier, comparé au précédent état lisible,
 * daté par ce commit. Le premier état est la base : seules ses entrées `proposed` en sont des événements. Depuis
 * 3.12.0, un point de reprise est la base : l'historique part de lui, et ses événements suivent, numérotés après ceux
 * que le dépôt de l'application avait lus (D14.INV-4). Avertit d'un état absent ou illisible, sans s'y arrêter.
 */
export function evenementsDesConcepts(projet) {
  const avertissements = [];
  const reprise = pointDeReprise(projet);
  if (reprise?.erreur) return { evenements: [], avertissements, erreurs: [reprise.erreur], reprise: null };
  let historique = '';
  let depuisLaReprise = null;
  try {
    historique = git(projet, 'log', '--first-parent', '--reverse', '--format=%H%x09%P%x09%ct', 'HEAD', '--', CONCEPTS);
    if (reprise) {
      const premiers = git(projet, 'rev-list', '--first-parent', '--reverse', 'HEAD').split('\n').filter(Boolean);
      const i = premiers.indexOf(reprise.commit);
      if (i === -1) return { evenements: [], avertissements, erreurs: [`point de reprise ${reprise.commit.slice(0, 12)} hors du premier parent de la branche courante`], reprise };
      depuisLaReprise = new Set(premiers.slice(i));
    }
  } catch {
    return { evenements: [], avertissements, erreurs: [], reprise };
  }
  const evenements = [];
  let precedent = null;
  for (const ligne of historique.split('\n').filter(Boolean)) {
    const [commit, parents, secondes] = ligne.split('\t');
    if (depuisLaReprise && !depuisLaReprise.has(commit)) continue;
    const registre = registreA(projet, commit);
    if (registre === null) {
      avertissements.push(`${CONCEPTS} absent ou illisible au commit ${commit.slice(0, 12)} : cet état est ignoré`);
      continue;
    }
    if (reprise && commit === reprise.commit) {
      precedent = registre; // le registre repris : la base, que le dépôt de l'application a déjà lue
      continue;
    }
    const date = dateUtc(secondes);
    const parent = parents.split(' ').filter(Boolean)[0] ?? null;
    const ids = [...new Set([...registre.keys(), ...(precedent?.keys() ?? [])])].sort(parCodePoint);
    for (const id of ids) {
      const avant = precedent?.get(id);
      const apres = registre.get(id);
      if (avant === apres) continue;
      if (apres === undefined) evenements.push({ date, id, sorte: 'retrait', statut: 'retire' });
      else if (avant === undefined && apres === 'proposed') evenements.push({ date, id, sorte: 'proposition', statut: 'proposed', secondOrdre: ajouteeAuSecondOrdre(projet, commit, parent, id) });
      else if (avant === undefined && precedent === null) continue; // base : le registre de départ, ou l'état d'avant l'historique
      else evenements.push({ date, id, sorte: 'statut', statut: apres, avant: avant ?? null });
    }
    precedent = registre;
  }
  const decalage = reprise ? reprise.concepts : 0;
  return { evenements: evenements.map((e, i) => ({ ...e, n: decalage + i + 1 })), avertissements, erreurs: [], reprise };
}

const ORDRE_DES_STATUTS = ['proposed', 'experimental', 'validated'];

/** Enveloppe partielle d'un événement du registre des concepts (socle, section 6.3, précisée par le module observation). */
export function traduireConcept(e, { sel, depart, numeroDeProposition }) {
  const commun = {
    date: e.date, source: { format: FORMAT_CONCEPTS, numero: e.n }, cible: 'instance', motif: `concept-${domaineDe(e.id)}`,
    ancre: { nature: 'concept', ref: depart.has(e.id) ? e.id : empreinteSalee(sel, e.id) },
  };
  if (e.sorte === 'proposition') {
    return { ...commun, ordre: 'OC2', niveau: e.secondOrdre ? 'N2' : 'humain', type: 'proposition', sujet: e.secondOrdre ? SUJET_AGENT : 'developpeur', nature: 'proposed' };
  }
  const vise = numeroDeProposition(e.id);
  const valeur = e.sorte === 'retrait' ? 'refusee'
    : ORDRE_DES_STATUTS.indexOf(e.statut) > ORDRE_DES_STATUTS.indexOf(e.avant ?? 'proposed') ? 'retenue' : 'amendee';
  return { ...commun, ordre: 'OC2', niveau: 'humain', type: 'decision', sujet: 'referent', nature: e.statut, ...(vise ? { decision: { valeur, vise } } : {}) };
}

// ---- Registre des écarts : lignes décidées ----

/**
 * Lignes du tableau du registre des écarts, celui dont l'en-tête commence par Date et Ticket, hors la ligne
 * d'exemple du modèle, numérotées dans leur ordre : le rang d'une ligne est son numéro.
 */
export function lignesDesEcarts(texte) {
  if (texte === null) return [];
  const cellules = (l) => l.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
  const lignes = texte.split('\n');
  const iEntete = lignes.findIndex((l) => /^\s*\|\s*Date\s*\|\s*Ticket\s*\|/.test(l));
  if (iEntete === -1) return [];
  const tableau = [];
  for (const l of lignes.slice(iEntete + 1)) {
    if (!l.trim().startsWith('|')) break;
    if (!/^\|[\s|:-]+\|$/.test(l.trim())) tableau.push(cellules(l));
  }
  return tableau
    .filter((c) => c[1] !== LIGNE_D_EXEMPLE)
    .map((c, i) => ({ n: i + 1, date: c[0] ?? '', ticket: c[1] ?? '', invariant: c[2] ?? '', ecart: c[3] ?? '', decision: c[4] ?? '' }));
}

const PREFIXE_PAR_DEFAUT = { D: SYSTEME, SC: 'socle-back-front', SO: 'socle-observation', SA: 'socle-acceptable' };
/** Invariant du dépôt que cite une cellule, préfixé par sa spécification ; null pour un invariant du projet. */
function invariantCite(cellule, invariants) {
  const m = REGLE_DU_DEPOT.exec(cellule);
  if (!m) return null;
  const id = `${m[1] ?? PREFIXE_PAR_DEFAUT[m[3]]}:${m[2]}`;
  return invariants.has(id) ? id : null;
}

/** Sorte d'une décision : `respecter`, `derogation` validée par un nom, ou null tant que la ligne n'est pas décidée. */
const sorteDeDecision = (decision) => {
  const d = decision.toLowerCase();
  if (/^respecter\b/.test(d)) return 'respecter';
  if (/^d[ée]rogation\s+valid[ée]e\s+par\s+\S/.test(d)) return 'derogation';
  return null;
};

// Refus de la garde et réponses d'un humain (D13, depuis 3.11.0 ; socle, section 6.4) : un refus porte la décision
// « refus » et l'écart « refus <garde> : <objet> » ; une réponse, l'écart « réponse au refus de la ligne <n> » et
// la décision « dérogation validée par <nom> » ou « faux refus déclaré par <nom> ».
export const REFUS = /^refus\s+(commandes|ecriture|perimetre|lecons)\s+:\s+\S/;
export const REPONSE = /^r[ée]ponse\s+au\s+refus\s+de\s+la\s+ligne\s+(\d+)$/i;
export const estRefus = (l) => /^refus$/i.test(l.decision.trim());
export const reponseA = (l) => {
  const m = REPONSE.exec(l.ecart.trim());
  return m ? Number(m[1]) : null;
};
const sorteDeReponse = (decision) => {
  const d = decision.toLowerCase();
  if (/^d[ée]rogation\s+valid[ée]e\s+par\s+\S/.test(d)) return 'derogation';
  if (/^faux\s+refus\s+d[ée]clar[ée]\s+par\s+\S/.test(d)) return 'faux-refus';
  return null;
};

/** Enveloppe partielle d'un refus de la garde (socle, section 6.4). */
export function traduireRefus(l, { sel, invariants }) {
  const m = REFUS.exec(l.ecart.trim());
  if (!m) throw new Error('refus sans garde : l\'écart s\'écrit « refus <garde> : <objet> », garde commandes, ecriture, perimetre ou lecons');
  const garde = m[1];
  const invariant = invariantCite(l.invariant, invariants);
  return {
    date: `${l.date}T00:00:00Z`, source: { format: FORMAT_ECARTS, numero: l.n }, type: 'refus', ordre: 'OC1', niveau: 'N1', sujet: SUJET_AGENT,
    nature: garde, motif: `refus-${garde}`, cible: invariant ? 'specification' : 'instance', ancre: { nature: 'ticket', ref: empreinteSalee(sel, l.ticket) },
    ...(invariant ? { invariant } : {}),
  };
}

/** Enveloppe partielle de la réponse à un refus, qui vise l'enveloppe de ce refus (socle, section 6.4). */
export function traduireReponse(l, refusVise, { numeroDuRefus }) {
  if (!JOUR.test(l.date)) throw new Error(`date « ${l.date} » : AAAA-MM-JJ`);
  const sorte = sorteDeReponse(l.decision);
  if (!sorte) throw new Error('réponse sans décision : « dérogation validée par <nom> » ou « faux refus déclaré par <nom> »');
  if (sorte === 'derogation') {
    const regle = REGLE_DU_DEPOT.exec(refusVise.invariant);
    if (regle) throw new Error(`dérogation au refus de la ligne ${refusVise.n}, qui cite ${regle[0]} : aucune règle du dépôt ne se déroge, seule une entrée du projet déclarée dérogeable (orchestrateur-c7e:D13.INV-3)`);
  }
  const visee = refusVise.partielle;
  return {
    date: `${l.date}T00:00:00Z`, source: { format: FORMAT_ECARTS, numero: l.n }, type: sorte === 'derogation' ? 'derogation' : 'decision', ordre: 'OC1', niveau: 'humain',
    sujet: 'referent', nature: sorte, motif: visee.motif, cible: visee.cible, ancre: visee.ancre, ...(visee.invariant ? { invariant: visee.invariant } : {}),
    decision: { valeur: sorte === 'derogation' ? 'amendee' : 'refusee', vise: numeroDuRefus() },
  };
}

/** Enveloppe partielle d'une ligne décidée du registre des écarts (socle, section 6.4) ; null si elle attend sa décision. */
export function traduireEcart(l, { sel, invariants }) {
  const sorte = sorteDeDecision(l.decision);
  if (!sorte) return null;
  if (!JOUR.test(l.date)) throw new Error(`date « ${l.date} » : AAAA-MM-JJ`);
  if (!l.ticket) throw new Error('ticket absent');
  const invariant = invariantCite(l.invariant, invariants);
  const commun = {
    date: `${l.date}T00:00:00Z`, source: { format: FORMAT_ECARTS, numero: l.n }, cible: 'instance', nature: sorte,
    motif: invariant ? `ecart-${invariant.toLowerCase().replace(/[:.]/g, '-')}` : 'ecart-invariant-projet',
    ancre: { nature: 'ticket', ref: empreinteSalee(sel, l.ticket) }, ...(invariant ? { invariant } : {}),
  };
  return sorte === 'respecter'
    ? { ...commun, ordre: 'OC1', niveau: 'N1', type: 'ecart', sujet: SUJET_AGENT }
    : { ...commun, ordre: 'OC1', niveau: 'humain', type: 'derogation', sujet: 'referent' };
}

// ---- Registre des kits (D13.INV-4, depuis 3.11.0 ; socle, section 6.10) ----

/** Lignes du registre des kits, numérotées à partir de 1 : date, ticket, kit, empreinte du patch, étape, par. */
export function lignesDesKits(texte) {
  if (texte === null) return [];
  const cellules = (l) => l.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim());
  const lignes = texte.split('\n');
  const iEntete = lignes.findIndex((l) => /^\s*\|\s*Date\s*\|\s*Ticket\s*\|\s*Kit\s*\|/.test(l));
  if (iEntete === -1) return [];
  const tableau = [];
  for (const l of lignes.slice(iEntete + 1)) {
    if (!l.trim().startsWith('|')) break;
    if (!/^\|[\s|:-]+\|$/.test(l.trim())) tableau.push(cellules(l));
  }
  return tableau.map((c, i) => ({ n: i + 1, date: c[0] ?? '', ticket: c[1] ?? '', kit: c[2] ?? '', empreinte: c[3] ?? '', etape: c[4] ?? '', par: c[5] ?? '' }));
}

/** Enveloppe partielle d'une étape d'un kit (socle, section 6.10). */
export function traduireKit(l, { sel, numeroDeRemise }) {
  const nature = ETAPES[l.etape];
  const commun = {
    date: `${l.date}T00:00:00Z`, source: { format: FORMAT_KITS, numero: l.n }, ordre: 'OC1', nature, motif: 'kit-dev', cible: 'instance',
    ancre: { nature: 'kit', ref: empreinteSalee(sel, l.empreinte) },
  };
  if (nature === 'remis') return { ...commun, type: 'observation', niveau: 'N1', sujet: SUJET_AGENT };
  if (nature === 'validation') return { ...commun, type: 'decision', niveau: 'humain', sujet: 'developpeur', decision: { valeur: 'retenue', vise: numeroDeRemise() } };
  return { ...commun, type: 'observation', niveau: 'humain', sujet: 'developpeur' };
}

// ---- Campagnes de mesure : lues au dernier commit ----

/** Lecteur des campagnes commitées, à une révision : les fichiers sous docs/c7e/campagnes, tels que Git les garde. */
function lecteurCommite(projet, revision = 'HEAD') {
  let chemins = [];
  try {
    chemins = git(projet, '-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', revision, '--', CAMPAGNES).split('\n').filter(Boolean);
  } catch {
    chemins = [];
  }
  const sous = (rel) => chemins.filter((c) => c.startsWith(`${rel}/`)).map((c) => c.slice(rel.length + 1));
  return {
    existe: (rel) => chemins.includes(rel) || sous(rel).length > 0,
    lire: (rel) => {
      const texte = contenuA(projet, revision, rel);
      if (texte === null) throw new Error(`${rel} : absent du commit`);
      return texte;
    },
    dossiers: (rel) => [...new Set(sous(rel).filter((c) => c.includes('/')).map((c) => c.split('/')[0]))].sort(parCodePoint),
    fichiers: (rel) => sous(rel).filter((c) => !c.includes('/')).sort(parCodePoint),
  };
}

/**
 * Les campagnes commitées, chacune avec son état : `close` quand son plan est ratifié, chaque ticket évalué et son
 * résultat celui que l'outil regénère ; sinon `non-ratifiee`, `en-cours` ou `sans-resultat`. Une campagne qui ne
 * passe pas les contrôles de `campagne.mjs` porte ses erreurs : c'est une source illisible.
 */
export function campagnesCommitees(projet = '.') {
  const lecteur = lecteurCommite(projet);
  return campagnes(projet, lecteur).map((nom) => {
    const v = verifierCampagne({ projet, campagne: nom, lecteur });
    if (v.erreurs.length > 0) return { nom, etat: 'fautive', erreurs: v.erreurs };
    const lu = lireCampagne(projet, nom, lecteur);
    if (!lu.plan.ratification) return { nom, etat: 'non-ratifiee', erreurs: [] };
    const m = mesurer({ projet, campagne: nom, lecteur });
    if (!m.close) return { nom, etat: 'en-cours', evaluees: m.paires.evaluees, paires: m.paires.plan, erreurs: [] };
    if (!lecteur.existe(`${CAMPAGNES}/${nom}/${RESULTAT}`)) return { nom, etat: 'sans-resultat', erreurs: [] };
    return { nom, etat: 'close', plan: lu.plan, evaluations: lu.evaluations, mesure: m, erreurs: [] };
  });
}

/**
 * Traduit une campagne close (socle, section 6.9) : pour chaque ticket, dans l'ordre du plan, une enveloppe par
 * indicateur défini de son évaluation, numérotée par son rang, 2i − 1 avec la méthode, 2i sans ; puis le verdict de
 * Q, numéro 1, et celui de R, numéro 2, datés de la dernière évaluation. À la version de la méthode évaluée.
 */
export function traduireCampagne(c, { sel }) {
  const journal = empreinteSalee(sel, c.nom);
  const ancre = { nature: 'campagne', ref: journal };
  const systeme = { nom: SYSTEME, version: c.plan.methode };
  const parTicket = new Map(c.evaluations.map((e) => [e.entete.ticket, e.entete]));
  const res = [];
  c.plan.paires.forEach((p, i) => {
    CONDITIONS.forEach((condition, k) => {
      const e = parTicket.get(p[condition]);
      const valeurs = indicateurs(e);
      for (const [indicateur, motif] of Object.entries(MOTIFS_CAMPAGNE)) {
        if (valeurs[indicateur] === null) continue;
        res.push({
          systeme, date: `${e.date}T00:00:00Z`, ordre: 'OC2', niveau: EVALUATEURS[e.evaluateur], type: 'observation', motif, sujet: e.evaluateur,
          source: { format: FORMAT_EVALUATION, journal, numero: 2 * i + 1 + k }, nature: condition, cible: 'instance', ancre,
          mesure: { nom: 'milliemes', valeur: milliemes(valeurs[indicateur]) },
        });
      }
    });
  });
  const date = `${c.evaluations.map((e) => e.entete.date).sort().at(-1)}T00:00:00Z`;
  Object.entries(MOTIFS_CAMPAGNE).forEach(([indicateur, motif], k) => {
    const v = c.mesure.indicateurs[indicateur];
    res.push({
      systeme, date, ordre: 'OC2', niveau: 'N2', type: 'observation', motif, sujet: SUJET_AGENT,
      source: { format: FORMAT_RESULTAT, journal, numero: k + 1 }, nature: v.verdict, cible: 'specification', ancre,
      mesure: { nom: 'paires-evaluees', valeur: v.evaluees },
    });
  });
  return res;
}

// ---- Journal d'enveloppes ----

export function lireJournal(projet = '.', journal = JOURNAL) {
  const lignes = lignesDe(join(projet, journal));
  const enveloppes = lignes.map((l) => {
    try {
      const x = JSON.parse(l);
      return estObjet(x) ? x : null;
    } catch {
      return null;
    }
  });
  return { lignes, enveloppes };
}

/**
 * Écarts du journal (SO1, SO2) : lignes lisibles, canoniques et au schéma fermé, numéros consécutifs, dates dans
 * l'ordre, chaîne d'empreintes, une seule instance, tête qui désigne la dernière ligne ; avec le sel, l'instance
 * doit être la sienne.
 */
export function verifierJournal(projet = '.', { sel = null } = {}) {
  const { lignes, enveloppes } = lireJournal(projet);
  const depart = conceptsDeDepart();
  const erreurs = [];
  lignes.forEach((ligne, i) => {
    const x = enveloppes[i];
    const nom = `ligne ${i + 1}`;
    if (!x) {
      erreurs.push(`${nom} : JSON illisible`);
      return;
    }
    erreurs.push(...controlerEnveloppe(x, { depart }).map((e) => `${nom} : ${e}`));
    if (ligneDe(x) !== ligne) erreurs.push(`${nom} : ligne non canonique, écrite hors de l'export`);
    if (x.numero !== i + 1) erreurs.push(`${nom} : numéro ${x.numero}, attendu ${i + 1} : ligne insérée ou supprimée`);
    if (x.precedent !== (i === 0 ? null : sha256(lignes[i - 1]))) erreurs.push(`${nom} : empreinte du précédent fausse, la ligne ${i} a été réécrite, insérée ou supprimée`);
    const avant = enveloppes[i - 1];
    if (avant && String(x.date) < String(avant.date)) erreurs.push(`${nom} : date ${x.date} antérieure à celle de la ligne ${i}`);
    if (enveloppes[0] && x.instance !== enveloppes[0].instance) erreurs.push(`${nom} : instance différente de celle de la ligne 1`);
  });
  if (sel && enveloppes[0] && enveloppes[0].instance !== sha256(sel)) erreurs.push('le sel de ce clone n\'est pas celui de l\'instance du journal');
  const tete = lireJson(join(projet, TETE));
  if (lignes.length > 0) {
    if (!tete) erreurs.push(`${TETE} absente`);
    else if (tete.illisible) erreurs.push(`${TETE} illisible`);
    else if (tete.schema !== SCHEMA || tete.numero !== lignes.length) erreurs.push(`${TETE} annonce la ligne ${tete.numero}, le journal s'arrête à la ligne ${lignes.length} : lignes supprimées ou ajoutées hors de l'export`);
    else if (tete.empreinte !== sha256(lignes.at(-1))) erreurs.push(`${TETE} : la dernière ligne, n° ${lignes.length}, a été réécrite`);
  } else if (tete) erreurs.push(`${TETE} présente pour un journal vide`);
  return [...new Set(erreurs)];
}

/** Journaux d'enveloppes du projet, de tous ses systèmes : `docs/c7e/observations*.jsonl`. */
function journauxDuProjet(projet) {
  const dossier = join(projet, 'docs', 'c7e');
  return existsSync(dossier) ? readdirSync(dossier).filter((n) => /^observations.*\.jsonl$/.test(n)).sort(parCodePoint).map((n) => `docs/c7e/${n}`) : [];
}

// ---- Sel de l'instance ----

/** Sel de l'instance, s'il a été tiré, et son emplacement ; le sel n'est jamais affiché ni exporté. */
export function lireSel(projet = '.') {
  const commun = repertoireGitCommun(projet);
  if (!commun) return { erreur: `${projet} n'est pas dans un dépôt Git : l'export de l'orchestrateur lit l'historique du projet, et le sel de l'instance se garde dans son répertoire Git commun` };
  const chemin = join(commun, SEL);
  if (!existsSync(chemin)) return { chemin, sel: null };
  const sel = readFileSync(chemin, 'utf8').trim();
  return EMPREINTE.test(sel) ? { chemin, sel } : { erreur: `sel de l'instance illisible dans <git-common-dir>/${SEL} : 64 caractères hexadécimaux attendus` };
}

// ---- Export ----

const refus = (erreurs) => ({ erreurs, avertissements: [], ajoutees: 0, total: null, selTire: false });

/** Sources traduites : événements des concepts, lignes des écarts, puis campagnes closes, chacune avec sa clé. */
function sourcesTraduites(projet, sel, { depart, invariants, numeros, enveloppes = [] }) {
  const lus = evenementsDesConcepts(projet);
  const { evenements, avertissements, reprise } = lus;
  const erreurs = [...(lus.erreurs ?? [])];
  const propositions = new Map();
  // Depuis une reprise, la proposition d'une entrée peut être d'avant elle : la dernière que le journal en porte.
  const avantLaReprise = (id) => {
    if (!reprise) return null;
    const ref = depart.has(id) ? id : empreinteSalee(sel, id);
    const x = enveloppes.filter((y) => y.source?.format === FORMAT_CONCEPTS && y.type === 'proposition' && y.source.numero <= reprise.concepts && y.ancre?.ref === ref).at(-1);
    return x ? cleDe(x) : null;
  };
  const concepts = [];
  for (const e of evenements) {
    const cle = cleSource({ format: FORMAT_CONCEPTS, numero: e.n });
    // La proposition que vise une décision est la dernière proposition de l'entrée avant elle.
    const visee = e.sorte === 'proposition' ? null : propositions.get(e.id) ?? avantLaReprise(e.id);
    if (e.sorte === 'proposition') propositions.set(e.id, cle);
    const numeroDeProposition = () => (visee ? numeros.get(visee) ?? null : null);
    concepts.push({ cle, e, traduire: () => traduireConcept(e, { sel, depart, numeroDeProposition }) });
  }
  // Registre des écarts : écarts décidés, refus de la garde et réponses, qui visent un refus antérieur.
  const ecarts = [];
  const refusLus = new Map();
  for (const l of lignesDesEcarts(contenuA(projet, 'HEAD', ECARTS))) {
    try {
      const vise = reponseA(l);
      if (vise !== null) {
        const r = refusLus.get(vise);
        if (!r) throw new Error(`réponse au refus de la ligne ${vise}, qui n'est pas un refus antérieur`);
        if (r.repondu) throw new Error(`le refus de la ligne ${vise} a déjà sa réponse`);
        const partielle = traduireReponse(l, r, { numeroDuRefus: () => numeros.get(r.cle) ?? null });
        r.repondu = true;
        ecarts.push({ cle: cleSource(partielle.source), e: l, traduire: () => ({ ...partielle, decision: { ...partielle.decision, vise: numeros.get(r.cle) ?? null } }) });
      } else if (estRefus(l)) {
        if (!JOUR.test(l.date)) throw new Error(`date « ${l.date} » : AAAA-MM-JJ`);
        if (!l.ticket) throw new Error('ticket absent');
        const partielle = traduireRefus(l, { sel, invariants });
        const cle = cleSource(partielle.source);
        refusLus.set(l.n, { n: l.n, invariant: l.invariant, partielle, cle, repondu: false });
        ecarts.push({ cle, e: l, traduire: () => partielle });
      } else {
        const partielle = traduireEcart(l, { sel, invariants });
        if (partielle) ecarts.push({ cle: cleSource(partielle.source), e: l, traduire: () => partielle });
      }
    } catch (x) {
      erreurs.push(`${ECARTS}, ligne ${l.n} : ${x.message}`);
    }
  }
  // Registre des kits : chaque étape, dans l'ordre des étapes de son kit ; une validation vise sa remise.
  const kits = [];
  const etatsDesKits = new Map();
  for (const l of lignesDesKits(contenuA(projet, 'HEAD', KITS))) {
    const ecart = ecartDOrdre(l, etatsDesKits);
    if (ecart) {
      erreurs.push(`${KITS}, ligne ${l.n} : ${ecart}`);
      continue;
    }
    if (l.etape === 'remis') etatsDesKits.set(l.kit, { empreinte: l.empreinte, etapes: [], remise: cleSource({ format: FORMAT_KITS, numero: l.n }) });
    const e = etatsDesKits.get(l.kit);
    e.etapes.push(l.etape);
    const remise = e.remise;
    kits.push({ cle: cleSource({ format: FORMAT_KITS, numero: l.n }), e: l, traduire: () => traduireKit(l, { sel, numeroDeRemise: () => numeros.get(remise) ?? null }) });
  }
  // Une campagne fautive est une source illisible ; une campagne qui n'est pas close ne sort pas.
  const etats = campagnesCommitees(projet);
  for (const c of etats) erreurs.push(...c.erreurs);
  const parCampagne = etats.filter((c) => c.etat === 'close').map((c) => traduireCampagne(c, { sel }).map((x) => ({ cle: cleDe(x), e: { date: x.date, n: x.source.numero, campagne: c.nom }, traduire: () => x })));
  return { erreurs, avertissements, concepts, ecarts, kits, campagnes: parCampagne, etats, reprise };
}

// Ce qu'une source réécrite depuis son export changerait ; pour une campagne, aussi sa mesure et la version évaluée.
const empreinteDeTraduction = (x) => JSON.stringify([
  x.type, x.nature, x.motif, x.niveau, x.sujet, x.invariant ?? null, x.ancre?.ref ?? null, x.decision?.valeur ?? null,
  x.mesure?.valeur ?? null, FORMATS_CAMPAGNE.includes(x.source?.format) ? x.systeme?.version ?? null : null,
]);

/**
 * Exporte les enregistrements nouveaux des deux registres ; renvoie { erreurs, avertissements, ajoutees, total,
 * selTire }. Tout ou rien : un journal altéré, une source réécrite depuis son export, un sel absent alors qu'un
 * journal d'enveloppes du projet existe, un sel étranger à l'un d'eux, une enveloppe mal formée arrêtent l'export,
 * et rien n'est écrit. Les options `sel` et `version` ne servent qu'aux tests.
 */
export function exporter({ projet = '.', source = projet, sel, version = versionDuSysteme(), depot = RACINE, garde = true } = {}) {
  if (garde) {
    const d = verifierDepotDeTickets(projet);
    if (d.ecarts.length > 0) return refus(d.ecarts.map((e) => `${e} : rien n'est exporté`));
  }
  const alteration = verifierJournal(projet);
  if (alteration.length > 0) return refus(alteration.map((e) => `journal altéré, ${e} : rien n'est exporté`));
  const { lignes, enveloppes } = lireJournal(projet);
  let chemin = null;
  let selTire = false;
  const autres = journauxDuProjet(projet).filter((j) => lireJournal(projet, j).lignes.length > 0);
  if (sel === undefined) {
    const lu = lireSel(projet);
    if (lu.erreur) return refus([lu.erreur]);
    ({ chemin, sel } = lu);
    if (sel === null) {
      if (autres.length > 0) return refus([`sel de l'instance absent de <git-common-dir>/${SEL} alors que ${autres.join(', ')} existe : un nouveau sel changerait l'identité de l'instance au milieu de ses journaux ; recopie dans ce clone, à cet emplacement, le sel du clone qui les a commencés`]);
      sel = randomBytes(32).toString('hex');
      selTire = true;
    }
  } else if (repertoireGitCommun(projet) === null) return refus([`${projet} n'est pas dans un dépôt Git : l'export de l'orchestrateur lit l'historique du projet`]);
  const instance = sha256(sel);
  for (const j of autres) {
    const premiere = lireJournal(projet, j).enveloppes[0];
    if (premiere && premiere.instance !== instance) return refus([`le sel de ce clone n'est pas celui de l'instance du journal ${j} : rien n'est exporté`]);
  }

  const depart = conceptsDeDepart();
  const invariants = invariantsDuDepot(depot);
  const numeros = new Map(enveloppes.map((x) => [cleDe(x), x.numero]));
  const deja = new Map(enveloppes.map((x) => [cleDe(x), x]));
  const sources = sourcesTraduites(source, sel, { depart, invariants, numeros, enveloppes });
  if (sources.erreurs.length > 0) return { ...refus(sources.erreurs.map((e) => `source illisible, ${e} : rien n'est exporté`)), avertissements: sources.avertissements };

  // Une source déjà exportée doit se traduire comme à son export : sinon elle a été réécrite depuis.
  const reecritures = [];
  const presentes = new Set();
  for (const s of [...sources.concepts, ...sources.ecarts, ...sources.kits, ...sources.campagnes.flat()]) {
    presentes.add(s.cle);
    const exportee = deja.get(s.cle);
    if (exportee && empreinteDeTraduction(s.traduire()) !== empreinteDeTraduction(exportee)) reecritures.push(s);
  }
  // Un événement d'avant le point de reprise, exporté depuis le dépôt de l'application, ne se recalcule plus.
  const repris = (x) => sources.reprise && x.source.format === FORMAT_CONCEPTS && x.source.numero <= sources.reprise.concepts;
  for (const [cle, x] of deja) if (!presentes.has(cle) && !repris(x)) reecritures.push({ cle, e: { n: x.source.numero }, absente: true, format: x.source.format });
  if (reecritures.length > 0) {
    return refus([...new Set(reecritures.map((s) => {
      if (estDeCampagne(s.cle)) {
        return s.absente
          ? 'une campagne exportée n\'est plus close au dernier commit, ou a disparu : rien n\'est exporté ; une campagne exportée ne change plus'
          : `${CAMPAGNES}/${s.e.campagne} réécrite depuis son export : rien n'est exporté ; une campagne exportée ne change plus`;
      }
      if (s.cle.startsWith(FORMAT_KITS)) return `${KITS} réécrit : la ligne ${s.e.n} a changé depuis son export, ou a disparu : rien n'est exporté ; une étape exportée ne change plus`;
      return s.cle.startsWith(FORMAT_ECARTS)
        ? `${ECARTS} réécrit : la ligne ${s.e.n} a changé depuis son export, ou n'est plus décidée : rien n'est exporté ; rétablis-la telle qu'elle a été exportée, une décision nouvelle s'inscrit sur une ligne nouvelle`
        : `historique de ${CONCEPTS} réécrit, ou export lancé depuis une autre branche que celle de l'intégration : l'événement ${s.e.n} n'est plus celui qui a été exporté : rien n'est exporté`;
    }))]);
  }

  // Fusion par date des registres et des campagnes, sans changer l'ordre d'une même source ; à date égale, les
  // concepts d'abord, puis les écarts, puis les kits, puis les campagnes, dans l'ordre de leurs noms.
  const files = [sources.concepts, sources.ecarts, sources.kits, ...sources.campagnes].map((f) => f.filter((s) => !deja.has(s.cle)));
  const positions = files.map(() => 0);
  const ordre = [];
  for (;;) {
    let k = -1;
    files.forEach((f, i) => {
      const s = f[positions[i]];
      if (s && (k === -1 || String(s.e.date) < String(files[k][positions[k]].e.date))) k = i;
    });
    if (k === -1) break;
    ordre.push(files[k][positions[k]++]);
  }
  if (ordre.length === 0) return { erreurs: [], avertissements: sources.avertissements, ajoutees: 0, total: lignes.length, selTire: false };

  const erreurs = [];
  const ajout = [];
  let precedent = lignes.length > 0 ? sha256(lignes.at(-1)) : null;
  let derniere = enveloppes.at(-1)?.date ?? null;
  for (const s of ordre) {
    const numero = lignes.length + ajout.length + 1;
    const partielle = s.traduire();
    const date = derniere !== null && String(partielle.date) < derniere ? derniere : partielle.date;
    const enveloppe = { schema: SCHEMA, numero, systeme: { nom: SYSTEME, version }, instance, ...partielle, date, precedent };
    const ecarts = controlerEnveloppe(enveloppe, { depart });
    if (ecarts.length > 0) {
      const ou = estDeCampagne(s.cle) ? `${CAMPAGNES}/${s.e.campagne}, enregistrement` : s.cle.startsWith(FORMAT_ECARTS) ? `${ECARTS}, ligne` : s.cle.startsWith(FORMAT_KITS) ? `${KITS}, ligne` : `${CONCEPTS}, événement`;
      erreurs.push(...ecarts.map((x) => `${ou} ${s.e.n} : ${x}`));
      continue;
    }
    const ligne = ligneDe(enveloppe);
    ajout.push(ligne);
    numeros.set(s.cle, numero);
    precedent = sha256(ligne);
    derniere = date;
  }
  if (erreurs.length > 0) return { ...refus(erreurs.map((x) => `enveloppe refusée, ${x} : rien n'est écrit`)), avertissements: sources.avertissements };

  if (selTire) {
    try {
      mkdirSync(dirname(chemin), { recursive: true });
      writeFileSync(chemin, `${sel}\n`, { mode: 0o600, flag: 'wx' });
    } catch {
      return refus([`sel de l'instance impossible à écrire dans <git-common-dir>/${SEL} : rien n'est écrit`]);
    }
  }
  mkdirSync(dirname(join(projet, JOURNAL)), { recursive: true });
  appendFileSync(join(projet, JOURNAL), `${ajout.join('\n')}\n`);
  writeFileSync(join(projet, TETE), `${JSON.stringify({ schema: SCHEMA, numero: lignes.length + ajout.length, empreinte: precedent })}\n`);
  return { erreurs: [], avertissements: sources.avertissements, ajoutees: ajout.length, total: lignes.length + ajout.length, selTire };
}

// ---- État ----

/** Enveloppes du journal par type, par ordre et niveau, par sujet ; enregistrements en attente. */
export function etat(projet = '.') {
  const lu = lireSel(projet);
  const verification = verifierJournal(projet, { sel: lu.sel ?? null });
  const { enveloppes } = lireJournal(projet);
  const compter = (cle) => {
    const res = {};
    for (const x of enveloppes.filter(Boolean)) res[cle(x)] = (res[cle(x)] ?? 0) + 1;
    return res;
  };
  let enAttente = null;
  let campagnesDuProjet = [];
  if (!lu.erreur && (lu.sel || enveloppes.length === 0)) {
    const exportees = new Set(enveloppes.filter(Boolean).map((x) => cleDe(x)));
    const sources = sourcesTraduites(projet, lu.sel ?? '', { depart: conceptsDeDepart(), invariants: invariantsDuDepot(), numeros: new Map() });
    enAttente = [...sources.concepts, ...sources.ecarts, ...sources.kits, ...sources.campagnes.flat()].filter((s) => !exportees.has(s.cle)).length;
    const exporteesDe = new Map(sources.campagnes.map((f) => [f[0]?.e.campagne, f.every((s) => exportees.has(s.cle))]));
    campagnesDuProjet = sources.etats.map((c) => ({
      nom: c.nom, etat: c.etat, ...(c.etat === 'en-cours' ? { evaluees: c.evaluees, paires: c.paires } : {}), ...(c.etat === 'close' ? { exportee: exporteesDe.get(c.nom) ?? false } : {}),
    }));
  } else if (!lu.erreur) campagnesDuProjet = campagnesCommitees(projet).map((c) => ({ nom: c.nom, etat: c.etat, ...(c.etat === 'en-cours' ? { evaluees: c.evaluees, paires: c.paires } : {}) }));
  return {
    journal: JOURNAL,
    enveloppes: enveloppes.length,
    derniere: enveloppes.at(-1)?.date ?? null,
    parType: compter((x) => x.type),
    parOrdreEtNiveau: compter((x) => `${x.ordre} ${x.niveau}`),
    parSujet: compter((x) => x.sujet),
    enAttente,
    campagnes: campagnesDuProjet,
    verification,
  };
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node observation.mjs exporter [--projet <dossier>]',
  '  node observation.mjs verifier [--projet <dossier>]',
  '  node observation.mjs etat [--projet <dossier>] [--json]',
].join('\n');

const enLigne = (compte) => Object.entries(compte).sort(([a], [b]) => parCodePoint(a, b)).map(([k, n]) => `${k} ${n}`).join(' · ') || 'aucune';

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const options = {};
  for (let k = 0; k < reste.length; k++) {
    if (reste[k] === '--json') options.json = true;
    else if (reste[k] === '--projet' && reste[k + 1] !== undefined) options.projet = reste[++k];
    else {
      erreur(USAGE);
      return 2;
    }
  }
  const projet = options.projet ?? '.';
  if (commande === 'exporter' && !options.json) {
    const r = exporter({ projet });
    for (const a of r.avertissements) erreur(`ATTENTION  ${a}`);
    if (r.erreurs.length > 0) {
      for (const e of r.erreurs) erreur(`REFUS  ${e}`);
      return 1;
    }
    if (r.selTire) sortie(`sel de l'instance tiré et gardé dans <git-common-dir>/${SEL}, hors de l'arbre de travail : ni versionné ni exporté ; un autre clone du projet en aura besoin pour continuer ses journaux`);
    sortie(r.ajoutees === 0
      ? `aucun enregistrement nouveau : ${JOURNAL} inchangé, ${pluriel(r.total, 'enveloppe')}`
      : `${pluriel(r.ajoutees, 'enveloppe')} ajoutée${r.ajoutees > 1 ? 's' : ''} à ${JOURNAL}, ${r.total} en tout ; à versionner avec ${TETE}`);
    return 0;
  }
  if (commande === 'verifier' && !options.json) {
    const lu = lireSel(projet);
    const erreurs = verifierJournal(projet, { sel: lu.sel ?? null });
    if (erreurs.length > 0) {
      for (const e of erreurs) erreur(`ALTÉRÉ  ${e}`);
      return 1;
    }
    sortie(`journal intact : ${pluriel(lireJournal(projet).lignes.length, 'enveloppe')} au schéma ${SCHEMA}, chaîne et tête intactes`);
    return 0;
  }
  if (commande === 'etat') {
    const e = etat(projet);
    if (options.json) sortie(JSON.stringify(e, null, 2));
    else {
      sortie(`${e.journal} : ${pluriel(e.enveloppes, 'enveloppe')}${e.derniere ? `, la dernière datée ${e.derniere}` : ''}`);
      sortie(`  par type : ${enLigne(e.parType)}`);
      sortie(`  par ordre et niveau : ${enLigne(e.parOrdreEtNiveau)}`);
      sortie(`  par sujet : ${enLigne(e.parSujet)}`);
      sortie(`en attente d'export : ${e.enAttente ?? 'inconnu, sans le sel de l\'instance'}`);
      const ETATS = { close: 'close', 'en-cours': 'en cours', 'sans-resultat': 'toutes ses paires évaluées, résultat à écrire', 'non-ratifiee': 'plan non ratifié', fautive: 'fautive, à corriger' };
      if (e.campagnes.length > 0) sortie(`campagnes : ${e.campagnes.map((c) => `${c.nom} ${ETATS[c.etat]}${c.etat === 'en-cours' ? `, ${c.evaluees} paires évaluées sur ${c.paires}` : ''}${c.etat === 'close' && c.exportee !== undefined ? (c.exportee ? ', exportée' : ', à exporter') : ''}`).join(' ; ')}`);
      for (const v of e.verification) erreur(`ALTÉRÉ  ${v}`);
    }
    return e.verification.length > 0 ? 1 : 0;
  }
  erreur(USAGE);
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
