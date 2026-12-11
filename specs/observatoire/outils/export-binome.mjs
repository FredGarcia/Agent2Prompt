#!/usr/bin/env node
// Export des refus, des kits, des points de validation et des révisions de la constitution du binôme Agent2Dev et
// Agent2Test vers le socle d'observation (observatoire, D7, depuis 1.2.0, les kits depuis 1.3.0, les points depuis
// 1.4.0, les révisions depuis 1.6.0 ; socle-observation 1.5.0, sections 6.5 à 6.8). Il se lance depuis le clone du dépôt Agent2Prompt ; l'IA de l'observatoire ne
// l'exécute pas d'elle-même : elle en donne la commande au développeur.
//
// Le binôme n'a pas d'outil dans le dépôt, qui tient sa spécification et ses formats, pas son code : cet outil agit
// pour lui, à la source, dans le projet de l'application. Il lit, sans les modifier, les livrables d'Agent2Dev
// (agent2dev.livrable/1) et les journaux de tests d'Agent2Test (agent2test.journal-de-tests/1) qu'on lui désigne :
// chaque refus de leur rubrique acceptable, chaque réponse à un refus, dérogation ou faux refus, et chaque étape
// d'un kit de leur rubrique kits, remise, validation, application ou échec, retour arrière, et, pour Agent2Dev,
// chaque présentation d'un point de validation et sa décision, avec le délai de décision calculé à la source, et
// chaque entrée du grand livre qui révise la constitution, examen ou publication, de leur rubrique revisions,
// devient une enveloppe socle-observation.enveloppe/1, datée par la rubrique, au nom et à la version du système
// qui l'a produite, ajoutée au journal de ce système dans le projet, docs/c7e/observations-agent2dev.jsonl ou
// docs/c7e/observations-agent2test.jsonl : en ajout seul, chaque ligne chaînée à l'empreinte de la précédente, la
// tête portant le numéro et l'empreinte de la dernière (SO2). Aucun texte ne sort, ni l'objet refusé, ni le motif
// d'une réponse, ni le nom de qui l'a donnée, ni le commentaire d'un échec ou d'une décision, ni la version d'une
// constitution, et toute référence du projet, demande, campagne, empreinte d'un patch ou d'une constitution, grand
// livre, sort par son empreinte salée (SO3) : le
// sel de l'instance, partagé avec les autres systèmes qui exportent dans le projet, est gardé dans son répertoire
// Git commun, <git-common-dir>/agent2prompt/sel ; il n'est jamais versionné, affiché ni exporté. Un enregistrement
// déjà exporté ne l'est pas deux fois, ni une révision que portent plusieurs sources ; une rubrique réécrite
// depuis son export, deux sources qui disent autrement une même révision, comme une enveloppe mal formée,
// arrêtent l'export, sans rien écrire. L'outil n'écrit rien dans le magasin de l'observatoire, et ne versionne rien.
// Depuis 1.16.0, le projet est le dépôt de tickets de l'application, que tient l'orchestrateur C7E (D15) : exporter
// passe d'abord sa garde, outils/depots.mjs, et s'arrête sans rien écrire hors d'un dépôt de tickets conforme, un
// dépôt de l'application ne recevant que le livrable de chaque ticket.
//
// Usage, depuis le clone :
//   node specs/observatoire/outils/export-binome.mjs exporter --projet <dossier> <fichier>...
//   node specs/observatoire/outils/export-binome.mjs verifier --projet <dossier>
//   node specs/observatoire/outils/export-binome.mjs etat --projet <dossier> [--json]
// <dossier> : le dépôt de tickets de l'application, depuis 1.16.0 ; sans --projet, le dossier courant. <fichier> : le
// livrable.json d'une demande d'Agent2Dev, ou le journal-de-tests.json d'une campagne d'Agent2Test. Codes de
// sortie : 0 ; 1 pour un refus ou un journal altéré ; 2 pour un usage incorrect. Node 20 ou plus récent, modules
// natifs uniquement.

import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SCHEMA, canonique, controlerEnveloppe, repertoireGitCommun, sha256, verifierJournal } from './observatoire.mjs';
// La garde du dépôt de tickets est celle de l'orchestrateur : l'observatoire se lance toujours depuis le clone (D15).
import { verifierDepotDeTickets } from '../../orchestrateur-c7e/outils/depots.mjs';

export const SEL = 'agent2prompt/sel'; // sous le répertoire Git commun du projet, partagé par les systèmes de l'instance
// Les deux formats que traduit l'export, chacun avec son système, son journal d'enveloppes, la clé qui désigne une
// source dans l'instance, ses gardes, les rôles qui répondent à un refus, l'environnement de ses kits et les rôles
// qui valident un kit ou déclarent son application, avec leur sujet dans le socle.
export const FORMATS = {
  'agent2dev.livrable/1': {
    systeme: 'agent2dev', journal: 'docs/c7e/observations-agent2dev.jsonl', nomCle: 'demande.cle', cleDe: (x) => x.demande?.cle,
    gardes: ['perimetre', 'ecriture', 'commandes', 'lecons'], roles: { developpeur: 'developpeur', referent: 'referent' },
    environnement: 'dev', rolesKit: { developpeur: 'developpeur' },
    // Points de validation et leurs valeurs (agent2dev, module journal, section 4.1) ; seul le développeur y décide.
    points: {
      V0: ['valider', 'corriger', 'rejeter'], V1: ['confirmer', 'corriger'], V2: ['valider', 'repondre', 'corriger', 'rejeter'],
      V3: ['choisir', 'corriger'], V4: ['accepter', 'ajuster'], V5: ['accepter', 'corriger', 'recalculer'],
    },
    rolesPoint: { developpeur: 'developpeur' },
  },
  'agent2test.journal-de-tests/1': {
    systeme: 'agent2test', journal: 'docs/c7e/observations-agent2test.jsonl', nomCle: 'campagne', cleDe: (x) => x.campagne,
    gardes: ['perimetre', 'ecriture', 'lecons'], roles: { testeur: 'testeur', 'referent-qualite': 'referent' },
    environnement: 'test', rolesKit: { testeur: 'testeur', developpeur: 'developpeur' },
  },
};
export const JOURNAUX = Object.values(FORMATS).map((f) => f.journal);
// Une réponse à un refus : son type, sa nature et la valeur de sa décision sur le refus (socle, section 6.5).
const REPONSES = {
  deroger: { type: 'derogation', nature: 'derogation', valeur: 'amendee' },
  'faux-refus': { type: 'decision', nature: 'faux-refus', valeur: 'refusee' },
};
// Résultats d'une application déclarée ; un échec comprend le retour arrière que la fabrication a fait (socle, 6.6).
const RESULTATS = ['applique', 'echec'];
// Révisions de la constitution (socle, 6.8) : le sens d'une publication, l'avis d'un examen ; toutes se rapportent
// au grand livre du système dans l'instance, dont l'empreinte salée tient lieu de journal source.
const SENS = ['premiere', 'neutre', 'renforcement', 'relachement'];
const AVIS = ['favorable', 'reserve', 'defavorable'];
export const GRAND_LIVRE = 'grand-livre';
// Valeur de la décision sur une présentation, selon la valeur prise au point (socle, 6.7).
const DECISION_DE_POINT = {
  valider: 'retenue', confirmer: 'retenue', choisir: 'retenue', accepter: 'retenue',
  corriger: 'amendee', repondre: 'amendee', ajuster: 'amendee', recalculer: 'amendee',
  rejeter: 'refusee',
};
// Préfixe d'une règle citée sans le sien : `D` est une règle du système qui refuse.
const PREFIXES = { SA: 'socle-acceptable', SC: 'socle-back-front', SO: 'socle-observation' };
const REGLE = /^(?:([a-z][a-z0-9-]*):)?((D|SC|SO|SA)\d+\.INV-\d+)$/;
const DATE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const EMPREINTE = /^[0-9a-f]{64}$/;

const estObjet = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const entier = (v) => Number.isInteger(v) && v >= 1;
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
const teteDe = (journal) => journal.replace(/\.jsonl$/, '.tete');
const cleSource = (s) => `${s.format}|${s.journal ?? ''}|${s.numero}`;
export const ligneDe = (x) => JSON.stringify(canonique(x));
export const empreinteSalee = (sel, reference) => sha256(`${sel}:${reference}`);

/** Règle citée, préfixée par la spécification qui la définit ; une règle déjà préfixée garde son préfixe. */
export function prefixer(regle, systeme) {
  const m = REGLE.exec(regle);
  if (!m) return null;
  return m[1] ? regle : `${m[3] === 'D' ? systeme : PREFIXES[m[3]]}:${m[2]}`;
}

// ---- Sources : la rubrique acceptable d'un livrable ou d'un journal de tests ----

/**
 * Lit un fichier désigné, sa rubrique acceptable et sa rubrique kits. Renvoie { erreurs, source } : la source porte
 * son format, sa clé, sa demande, la version du système, et ses enregistrements, refus, réponses et étapes des
 * kits, dans l'ordre de leur numéro, chacun celui de sa ligne de journal, unique dans la source. Le fichier n'est
 * que lu. Une rubrique absente ne donne aucun enregistrement : aucun refus ni aucun kit n'a touché la source.
 */
export function lireSource(chemin) {
  let x;
  try {
    x = JSON.parse(lire(chemin));
  } catch {
    return { erreurs: [`${chemin} : JSON illisible`] };
  }
  if (!estObjet(x)) return { erreurs: [`${chemin} : objet JSON attendu`] };
  const f = FORMATS[x.format];
  if (!f) return { erreurs: [`${chemin} : format « ${x.format} », attendu ${Object.keys(FORMATS).join(' ou ')}`] };
  const erreurs = [];
  const cle = f.cleDe(x);
  const demande = x.demande?.cle;
  const version = x.versions?.specification;
  if (typeof cle !== 'string' || cle === '') erreurs.push(`${chemin} : ${f.nomCle} absent`);
  else if (cle === GRAND_LIVRE) erreurs.push(`${chemin} : ${f.nomCle} « ${GRAND_LIVRE} », réservé aux révisions, que le grand livre numérote`);
  if (typeof demande !== 'string' || demande === '') erreurs.push(`${chemin} : demande.cle absent`);
  if (typeof version !== 'string' || !VERSION.test(version)) erreurs.push(`${chemin} : versions.specification, la version x.y.z du système, absente`);
  const enregistrements = [];
  // Un numéro est celui d'une ligne du journal du système : les deux rubriques n'en partagent aucun.
  const numeros = new Set();
  const numero = (n, ici) => {
    if (!entier(n)) erreurs.push(`${ici} : n, le numéro de sa ligne de journal`);
    else if (numeros.has(n)) erreurs.push(`${ici} : numéro ${n} déjà pris dans la source`);
    else numeros.add(n);
  };
  const a = x.acceptable;
  if (a !== undefined) {
    if (!estObjet(a) || a.socle !== 'socle-acceptable' || typeof a.version !== 'string' || !VERSION.test(a.version) || !Array.isArray(a.refus)) {
      erreurs.push(`${chemin} : rubrique acceptable mal formée : le socle socle-acceptable, sa version et la liste des refus`);
    } else {
      a.refus.forEach((r, i) => {
        const ici = `${chemin}, refus ${i + 1}`;
        if (!estObjet(r)) {
          erreurs.push(`${ici} : objet attendu`);
          return;
        }
        const avant = erreurs.length;
        numero(r.n, ici);
        if (typeof r.date !== 'string' || !DATE.test(r.date)) erreurs.push(`${ici} : date, AAAA-MM-JJTHH:MM:SSZ, en UTC`);
        if (!f.gardes.includes(r.garde)) erreurs.push(`${ici} : garde « ${r.garde} », hors de la liste : ${f.gardes.join(', ')}`);
        if (!Array.isArray(r.regles) || r.regles.length === 0 || !r.regles.every((g) => typeof g === 'string' && REGLE.test(g))) erreurs.push(`${ici} : regles, la liste des règles citées, identifiants d'invariants`);
        const q = r.reponse;
        if (q !== null && q !== undefined && (!estObjet(q) || !(q.decision in REPONSES) || !(q.role in f.roles) || !entier(q.n) || typeof q.date !== 'string' || !DATE.test(q.date))) {
          erreurs.push(`${ici} : réponse mal formée : décision ${Object.keys(REPONSES).join(' ou ')}, rôle ${Object.keys(f.roles).join(' ou ')}, numéro et date`);
        }
        if (erreurs.length > avant) return;
        enregistrements.push({ sorte: 'refus', n: r.n, date: r.date, garde: r.garde, regle: r.regles[0] });
        if (estObjet(q)) {
          numero(q.n, `${ici}, réponse`);
          if (q.n <= r.n || q.date < r.date) erreurs.push(`${ici}, réponse : postérieure au refus, par son numéro et par sa date`);
          enregistrements.push({ sorte: 'reponse', n: q.n, date: q.date, garde: r.garde, regle: r.regles[0], refus: r.n, decision: q.decision, role: q.role });
        }
      });
    }
  }
  const pts = x.points;
  if (pts !== undefined && f.points) {
    if (!Array.isArray(pts)) erreurs.push(`${chemin} : rubrique points mal formée : la liste des présentations`);
    else pts.forEach((pt, i) => lirePoint(pt, `${chemin}, point ${i + 1}`, f, numero, erreurs, enregistrements));
  }
  const k = x.kits;
  if (k !== undefined) {
    if (!Array.isArray(k)) erreurs.push(`${chemin} : rubrique kits mal formée : la liste des kits`);
    else k.forEach((kit, i) => lireKit(kit, `${chemin}, kit ${i + 1}`, f, numero, erreurs, enregistrements));
  }
  // Les révisions se numérotent au grand livre, non au journal : elles restent à part, dans l'ordre de la rubrique.
  const revisions = [];
  const rv = x.revisions;
  if (rv !== undefined) {
    if (!Array.isArray(rv)) erreurs.push(`${chemin} : rubrique revisions mal formée : la liste des entrées du grand livre`);
    else lireRevisions(rv, chemin, erreurs, revisions);
  }
  if (erreurs.length > 0) return { erreurs };
  enregistrements.sort((p, q) => p.n - q.n);
  return { erreurs: [], source: { chemin, format: x.format, cle, demande, version, enregistrements, revisions } };
}

/**
 * La rubrique revisions : les entrées du grand livre qui révisent la constitution, dans leur ordre, chacune à son
 * numéro au grand livre et à sa date, avec la version et l'empreinte de la constitution ; une publication porte son
 * sens et ses relâchements et renforcements comptés, un examen son avis. Un examen précède la publication, en
 * relâchement, de la même constitution, et un relâchement suit son examen. Ajoute ses enregistrements, ou ses écarts
 * aux erreurs.
 */
function lireRevisions(rv, chemin, erreurs, revisions) {
  const avant = erreurs.length;
  rv.forEach((r, i) => {
    const ici = `${chemin}, révision ${i + 1}`;
    if (!estObjet(r)) {
      erreurs.push(`${ici} : objet attendu`);
      return;
    }
    if (!entier(r.n)) erreurs.push(`${ici} : n, le numéro de son entrée au grand livre`);
    if (typeof r.date !== 'string' || !DATE.test(r.date)) erreurs.push(`${ici} : date, AAAA-MM-JJTHH:MM:SSZ, en UTC`);
    if (typeof r.version !== 'string' || !VERSION.test(r.version)) erreurs.push(`${ici} : version, celle de la constitution, x.y.z`);
    if (typeof r.empreinte !== 'string' || !EMPREINTE.test(r.empreinte)) erreurs.push(`${ici} : empreinte, celle de la constitution, 64 caractères hexadécimaux`);
    if (r.type === 'constitution.publiee') {
      if (!SENS.includes(r.sens)) erreurs.push(`${ici} : sens « ${r.sens} », hors de la liste : ${SENS.join(', ')}`);
      else if (!Number.isInteger(r.relachements) || r.relachements < 0 || !Number.isInteger(r.renforcements) || r.renforcements < 0) erreurs.push(`${ici} : relachements et renforcements, des entiers positifs ou nuls`);
      else if ((r.sens === 'relachement') !== (r.relachements > 0)) erreurs.push(`${ici} : un relâchement compte au moins un relâchement, et seul un relâchement en compte`);
    } else if (r.type === 'constitution.examinee') {
      if (!AVIS.includes(r.avis)) erreurs.push(`${ici} : avis « ${r.avis} », hors de la liste : ${AVIS.join(', ')}`);
    } else erreurs.push(`${ici} : type « ${r.type} », constitution.examinee ou constitution.publiee`);
  });
  if (erreurs.length > avant) return;
  rv.forEach((r, j) => {
    const ici = `${chemin}, révision ${j + 1}`;
    const [precedente, suivante] = [rv[j - 1], rv[j + 1]];
    if (precedente && (r.n <= precedente.n || r.date < precedente.date)) erreurs.push(`${ici} : postérieure à la précédente, par son numéro au grand livre et par sa date`);
    if (r.type === 'constitution.examinee' && !(suivante?.type === 'constitution.publiee' && suivante.sens === 'relachement' && suivante.empreinte === r.empreinte)) erreurs.push(`${ici} : un examen précède la publication, en relâchement, de la même constitution`);
    if (r.type === 'constitution.publiee' && r.sens === 'relachement' && !(precedente?.type === 'constitution.examinee' && precedente.empreinte === r.empreinte)) erreurs.push(`${ici} : relâchement sans l'examen de la même constitution juste avant lui`);
  });
  if (erreurs.length > avant) return;
  for (const r of rv) {
    const commun = { sorte: 'revision', n: r.n, date: r.date, empreinte: r.empreinte };
    revisions.push(r.type === 'constitution.examinee' ? { ...commun, etape: 'examen', avis: r.avis } : { ...commun, etape: 'publication', sens: r.sens, relachements: r.relachements });
  }
}

/**
 * Un kit de la rubrique kits : sa remise, puis sa validation, son application ou son échec, son retour arrière,
 * chaque étape à sa ligne de journal, avec son rôle, chacune postérieure à la précédente par son numéro et par sa
 * date. Un kit ne s'applique qu'après sa validation ; un échec comprend son retour arrière, et seul un kit appliqué
 * se défait ensuite. Ajoute ses étapes aux enregistrements, ou ses écarts aux erreurs.
 */
function lireKit(kit, ici, f, numero, erreurs, enregistrements) {
  if (!estObjet(kit)) {
    erreurs.push(`${ici} : objet attendu`);
    return;
  }
  const avant = erreurs.length;
  if (!entier(kit.n)) erreurs.push(`${ici} : n, le numéro de sa ligne de journal`);
  if (typeof kit.date !== 'string' || !DATE.test(kit.date)) erreurs.push(`${ici} : date, AAAA-MM-JJTHH:MM:SSZ, en UTC`);
  if (kit.environnement !== f.environnement) erreurs.push(`${ici} : environnement « ${kit.environnement} », ${f.environnement} attendu pour ${f.systeme}`);
  if (typeof kit.empreinte !== 'string' || !EMPREINTE.test(kit.empreinte)) erreurs.push(`${ici} : empreinte, celle du patch, 64 caractères hexadécimaux`);
  const etape = (nom, e, resultat) => {
    if (e === null || e === undefined) return null;
    if (!estObjet(e) || !entier(e.n) || typeof e.date !== 'string' || !DATE.test(e.date) || !(e.role in f.rolesKit) || (resultat && !RESULTATS.includes(e.resultat))) {
      erreurs.push(`${ici}, ${nom} : mal formée : numéro, date, rôle ${Object.keys(f.rolesKit).join(' ou ')}${resultat ? `, résultat ${RESULTATS.join(' ou ')}` : ''}`);
      return null;
    }
    return e;
  };
  const v = etape('validation', kit.validation, false);
  const a = etape('application', kit.application, true);
  const r = etape('retour arrière', kit.retourArriere, false);
  if (erreurs.length > avant) return;
  if (a && !v) erreurs.push(`${ici} : application sans validation : un kit ne s'applique qu'après sa validation`);
  if (r && a?.resultat !== 'applique') erreurs.push(`${ici} : retour arrière sans application réussie : un échec comprend son retour arrière`);
  const suite = [['remise', kit], ['validation', v], ['application', a], ['retour arrière', r]].filter(([, e]) => e);
  for (let j = 1; j < suite.length; j++) {
    const [nom, e] = suite[j];
    const [nomAvant, eAvant] = suite[j - 1];
    if (e.n <= eAvant.n || e.date < eAvant.date) erreurs.push(`${ici}, ${nom} : postérieure à la ${nomAvant}, par son numéro et par sa date`);
  }
  if (erreurs.length > avant) return;
  for (const [nom, e] of suite) numero(e.n, nom === 'remise' ? ici : `${ici}, ${nom}`);
  if (erreurs.length > avant) return;
  const commun = { sorte: 'kit', environnement: kit.environnement, empreinte: kit.empreinte, remise: kit.n };
  enregistrements.push({ ...commun, etape: 'remise', n: kit.n, date: kit.date });
  if (v) enregistrements.push({ ...commun, etape: 'validation', n: v.n, date: v.date, role: v.role });
  if (a) enregistrements.push({ ...commun, etape: 'application', n: a.n, date: a.date, role: a.role, resultat: a.resultat });
  if (r) enregistrements.push({ ...commun, etape: 'retour', n: r.n, date: r.date, role: r.role });
}

/**
 * Une présentation de la rubrique points : un point de validation, sa ligne et sa date ; sa décision, postérieure par
 * son numéro et par sa date, avec une valeur de la liste du point et son rôle, ou `null` tant qu'elle attend. Le
 * délai de décision, en secondes entières, se calcule sur les dates de la rubrique. Ajoute la présentation et sa
 * décision aux enregistrements, ou leurs écarts aux erreurs.
 */
function lirePoint(pt, ici, f, numero, erreurs, enregistrements) {
  if (!estObjet(pt)) {
    erreurs.push(`${ici} : objet attendu`);
    return;
  }
  const avant = erreurs.length;
  if (!entier(pt.n)) erreurs.push(`${ici} : n, le numéro de sa ligne point.ouvert`);
  if (typeof pt.date !== 'string' || !DATE.test(pt.date)) erreurs.push(`${ici} : date, AAAA-MM-JJTHH:MM:SSZ, en UTC`);
  const valeurs = f.points[pt.point];
  if (!valeurs) erreurs.push(`${ici} : point « ${pt.point} », hors de la liste : ${Object.keys(f.points).join(', ')}`);
  const d = pt.decision;
  if (d !== null && d !== undefined && valeurs && (!estObjet(d) || !entier(d.n) || typeof d.date !== 'string' || !DATE.test(d.date) || !valeurs.includes(d.valeur) || !(d.role in f.rolesPoint))) {
    erreurs.push(`${ici}, décision mal formée : numéro, date, valeur ${valeurs.join(' ou ')}, rôle ${Object.keys(f.rolesPoint).join(' ou ')}`);
  }
  if (erreurs.length > avant) return;
  if (estObjet(d) && (d.n <= pt.n || d.date < pt.date)) erreurs.push(`${ici}, décision : postérieure à la présentation, par son numéro et par sa date`);
  if (erreurs.length > avant) return;
  numero(pt.n, ici);
  if (estObjet(d)) numero(d.n, `${ici}, décision`);
  if (erreurs.length > avant) return;
  const commun = { sorte: 'point', point: pt.point, presentation: pt.n };
  enregistrements.push({ ...commun, etape: 'presentation', n: pt.n, date: pt.date });
  if (estObjet(d)) {
    const delai = Math.round((Date.parse(d.date) - Date.parse(pt.date)) / 1000);
    enregistrements.push({ ...commun, etape: 'decision', n: d.n, date: d.date, valeur: d.valeur, role: d.role, delai });
  }
}

/** Enveloppe partielle d'un enregistrement, selon la correspondance du socle (sections 6.5 à 6.8), sans numéro ni chaînage. */
export function traduire(e, source, sel) {
  const f = FORMATS[source.format];
  if (e.sorte === 'revision') {
    // Une révision vient du grand livre : son journal source ; l'ancre, la constitution, relie l'examen à sa publication.
    const revision = {
      date: e.date,
      source: { format: source.format, journal: empreinteSalee(sel, GRAND_LIVRE), numero: e.n },
      cible: 'instance',
      ancre: { nature: 'constitution', ref: empreinteSalee(sel, e.empreinte) },
      ordre: 'OC2',
      type: 'observation',
      motif: 'revision-constitution',
    };
    if (e.etape === 'examen') return { ...revision, niveau: 'N3', sujet: 'observateur-externe', nature: e.avis };
    return { ...revision, niveau: 'humain', sujet: 'referent', nature: e.sens, mesure: { nom: 'relachements', valeur: e.relachements } };
  }
  if (e.sorte === 'point') {
    // Un point de validation n'éprouve aucune règle : ni invariant ni cible de spécification ; l'ancre est la demande.
    const point = {
      date: e.date,
      source: { format: source.format, journal: empreinteSalee(sel, source.cle), numero: e.n },
      cible: 'instance',
      ancre: { nature: 'ticket', ref: empreinteSalee(sel, source.demande) },
      ordre: 'OC1',
      motif: `point-${e.point.toLowerCase()}`,
    };
    if (e.etape === 'presentation') return { ...point, niveau: 'N1', type: 'observation', sujet: `agent:${f.systeme}`, nature: 'presente' };
    return { ...point, niveau: 'humain', type: 'decision', sujet: f.rolesPoint[e.role], nature: e.valeur, decision: { valeur: DECISION_DE_POINT[e.valeur], vise: null }, mesure: { nom: 'delai-decision', valeur: e.delai } };
  }
  if (e.sorte === 'kit') {
    // Un kit n'éprouve aucune règle : ni invariant ni cible de spécification ; l'ancre relie ses étapes.
    const kit = {
      date: e.date,
      source: { format: source.format, journal: empreinteSalee(sel, source.cle), numero: e.n },
      cible: 'instance',
      ancre: { nature: 'kit', ref: empreinteSalee(sel, e.empreinte) },
      ordre: 'OC1',
      motif: `kit-${e.environnement}`,
    };
    if (e.etape === 'remise') return { ...kit, niveau: 'N1', type: 'observation', sujet: `agent:${f.systeme}`, nature: 'remis' };
    if (e.etape === 'validation') return { ...kit, niveau: 'humain', type: 'decision', sujet: f.rolesKit[e.role], nature: 'validation', decision: { valeur: 'retenue', vise: null } };
    return { ...kit, niveau: 'humain', type: 'observation', sujet: f.rolesKit[e.role], nature: e.etape === 'application' ? e.resultat : 'retour-arriere' };
  }
  const commun = {
    date: e.date,
    source: { format: source.format, journal: empreinteSalee(sel, source.cle), numero: e.n },
    cible: 'specification',
    invariant: prefixer(e.regle, f.systeme),
    ancre: { nature: 'ticket', ref: empreinteSalee(sel, source.demande) },
  };
  if (e.sorte === 'refus') return { ...commun, ordre: 'OC1', niveau: 'N1', type: 'refus', motif: `refus-${e.garde}`, sujet: `agent:${f.systeme}`, nature: e.garde };
  const r = REPONSES[e.decision];
  return { ...commun, ordre: 'OC1', niveau: 'humain', type: r.type, motif: `refus-${e.garde}`, sujet: f.roles[e.role], nature: r.nature, decision: { valeur: r.valeur, vise: null } };
}

const empreinteDeTraduction = (x) => JSON.stringify([x.type, x.nature, x.motif, x.niveau, x.sujet, x.invariant ?? null, x.ancre?.ref ?? null, x.decision?.valeur ?? null, x.mesure?.valeur ?? null]);

// ---- Journaux et sel ----

/** Journal d'enveloppes d'un système du binôme, lu et vérifié (SO1, SO2) : il ne porte que des enveloppes de ce système. */
export function lireJournal(projet, journal) {
  const lignes = lignesDe(join(projet, journal));
  const { erreurs, enveloppes } = verifierJournal(lignes, lireJson(join(projet, teteDe(journal))));
  const systeme = Object.values(FORMATS).find((f) => f.journal === journal).systeme;
  if (erreurs.length === 0 && enveloppes.some((x) => x.systeme.nom !== systeme)) erreurs.push(`une enveloppe d'un autre système que ${systeme}`);
  return { lignes, enveloppes, erreurs };
}

/** Journaux d'enveloppes du projet, de tous ses systèmes : `docs/c7e/observations*.jsonl`. */
function journauxDuProjet(projet) {
  const dossier = join(projet, 'docs', 'c7e');
  return existsSync(dossier) ? readdirSync(dossier).filter((n) => /^observations.*\.jsonl$/.test(n)).sort(parCodePoint).map((n) => `docs/c7e/${n}`) : [];
}

/** Sel de l'instance, s'il a été tiré, et son emplacement ; le sel n'est jamais affiché ni exporté. */
export function lireSel(projet = '.') {
  const commun = repertoireGitCommun(projet);
  if (!commun) return { erreur: `${projet} n'est pas dans un dépôt Git : le sel de l'instance se garde dans le répertoire Git commun du dépôt de tickets` };
  const chemin = join(commun, SEL);
  if (!existsSync(chemin)) return { chemin, sel: null };
  const sel = readFileSync(chemin, 'utf8').trim();
  return EMPREINTE.test(sel) ? { chemin, sel } : { erreur: `sel de l'instance illisible dans <git-common-dir>/${SEL} : 64 caractères hexadécimaux attendus` };
}

// ---- Export ----

const refus = (erreurs) => ({ erreurs, journaux: [], selTire: false });

/**
 * Exporte les enregistrements nouveaux des fichiers désignés ; renvoie { erreurs, journaux, selTire }, chaque journal
 * avec son système, ses enveloppes ajoutées et son total. Tout ou rien : un journal altéré, une source illisible ou
 * réécrite depuis son export, deux sources de même clé, un sel absent alors qu'un journal d'enveloppes du projet
 * existe, un sel étranger à l'un d'eux, une enveloppe mal formée arrêtent l'export, et rien n'est écrit. L'option
 * `sel` ne sert qu'aux tests.
 */
export function exporter({ projet = '.', fichiers = [], sel } = {}) {
  if (fichiers.length === 0) return refus(['aucun fichier désigné : le livrable d\'une demande d\'Agent2Dev, ou le journal de tests d\'une campagne d\'Agent2Test']);
  const ecarts = verifierDepotDeTickets(projet).ecarts;
  if (ecarts.length > 0) return refus([...ecarts.map((e) => `dépôt de tickets non conforme : ${e}`), 'rien n\'est exporté (observatoire:D15.INV-1)']);
  const journaux = new Map();
  for (const f of Object.values(FORMATS)) {
    const j = lireJournal(projet, f.journal);
    if (j.erreurs.length > 0) return refus(j.erreurs.map((e) => `${f.journal} altéré, ${e} : rien n'est exporté`));
    journaux.set(f.systeme, j);
  }

  let chemin = null;
  let selTire = false;
  const autres = journauxDuProjet(projet).filter((j) => lignesDe(join(projet, j)).length > 0);
  if (sel === undefined) {
    const lu = lireSel(projet);
    if (lu.erreur) return refus([lu.erreur]);
    ({ chemin, sel } = lu);
    if (sel === null) {
      if (autres.length > 0) return refus([`sel de l'instance absent de <git-common-dir>/${SEL} alors que ${autres.join(', ')} existe : un nouveau sel changerait l'identité de l'instance au milieu de ses journaux ; recopie dans ce clone, à cet emplacement, le sel du clone qui les a commencés`]);
      sel = randomBytes(32).toString('hex');
      selTire = true;
    }
  } else if (repertoireGitCommun(projet) === null) return refus([`${projet} n'est pas dans un dépôt Git : le sel de l'instance se garde dans le répertoire Git commun du projet de l'application`]);
  const instance = sha256(sel);
  for (const j of autres) {
    let premiere = null;
    try {
      premiere = JSON.parse(lignesDe(join(projet, j))[0]);
    } catch {
      premiere = null;
    }
    if (estObjet(premiere) && premiere.instance !== instance) return refus([`le sel de ce clone n'est pas celui de l'instance du journal ${j} : rien n'est exporté`]);
  }

  const sources = [];
  const erreurs = [];
  for (const fichier of fichiers) {
    const r = lireSource(fichier);
    if (r.erreurs.length > 0) erreurs.push(...r.erreurs);
    else sources.push(r.source);
  }
  for (const [i, s] of sources.entries()) {
    const meme = sources.findIndex((t) => t.format === s.format && t.cle === s.cle);
    if (meme !== i) erreurs.push(`${s.chemin} : même ${FORMATS[s.format].nomCle} que ${sources[meme].chemin} : une source par demande ou par campagne`);
  }
  if (erreurs.length > 0) return refus(erreurs.map((e) => `source refusée, ${e} : rien n'est exporté`));

  const ecritures = [];
  for (const [format, f] of Object.entries(FORMATS)) {
    const { lignes, enveloppes } = journaux.get(f.systeme);
    // Les sources d'un système, dans l'ordre de leur clé ; leurs enregistrements, dans l'ordre de leur numéro.
    const siennes = sources.filter((s) => s.format === format).sort((a, b) => parCodePoint(a.cle, b.cle));
    if (siennes.length === 0) continue;
    const deja = new Map(enveloppes.map((x) => [cleSource(x.source), x]));
    const numeros = new Map(enveloppes.map((x) => [cleSource(x.source), x.numero]));
    const files = siennes.map((s) => {
      const journal = empreinteSalee(sel, s.cle);
      return s.enregistrements.map((e) => ({
        s, e,
        cle: cleSource({ format, journal, numero: e.n }),
        // Ce que vise une décision : le refus d'une réponse, la remise d'une validation de kit.
        cleVisee: e.sorte === 'reponse' ? cleSource({ format, journal, numero: e.refus })
          : e.etape === 'validation' ? cleSource({ format, journal, numero: e.remise })
            : e.sorte === 'point' && e.etape === 'decision' ? cleSource({ format, journal, numero: e.presentation }) : null,
        partielle: traduire(e, s, sel),
      }));
    });
    // Les révisions, une file par source ; une entrée du grand livre que portent plusieurs sources ne compte qu'une
    // fois, et toutes doivent la dire de même.
    const grandLivre = empreinteSalee(sel, GRAND_LIVRE);
    const premieres = new Map();
    const divergentes = [];
    for (const s of siennes) {
      files.push(s.revisions.flatMap((e) => {
        const r = { s, e, cle: cleSource({ format, journal: grandLivre, numero: e.n }), cleVisee: null, partielle: traduire(e, s, sel) };
        const premiere = premieres.get(r.cle);
        if (!premiere) {
          premieres.set(r.cle, r);
          return [r];
        }
        if (empreinteDeTraduction(premiere.partielle) !== empreinteDeTraduction(r.partielle)) divergentes.push(`${s.chemin} : la révision ${e.n} du grand livre ne se dit pas comme dans ${premiere.s.chemin}`);
        return [];
      }));
    }
    if (divergentes.length > 0) return refus(divergentes.map((e) => `source refusée, ${e} : rien n'est exporté`));

    // Un enregistrement déjà exporté doit se traduire comme à son export, et rester dans sa rubrique.
    const reecrits = [];
    const presentes = new Set(files.flat().map((r) => r.cle));
    for (const r of files.flat()) {
      const x = deja.get(r.cle);
      if (x && empreinteDeTraduction(r.partielle) !== empreinteDeTraduction(x)) reecrits.push(`${r.s.chemin} : l'enregistrement ${r.e.n} a changé depuis son export`);
    }
    const designes = new Map(siennes.map((s) => [empreinteSalee(sel, s.cle), s]));
    for (const [cle, x] of deja) {
      const s = designes.get(x.source.journal);
      if (s && !presentes.has(cle)) reecrits.push(`${s.chemin} : l'enregistrement ${x.source.numero}, exporté, n'est plus dans sa rubrique`);
    }
    if (reecrits.length > 0) return refus(reecrits.map((e) => `rubrique réécrite, ${e} : rien n'est exporté ; une source ne change pas ce qu'elle a déjà rendu`));

    // Fusion des sources par date, sans changer l'ordre d'une même source ; à date égale, la première clé d'abord.
    const nouvelles = files.map((file) => file.filter((r) => !deja.has(r.cle)));
    const positions = nouvelles.map(() => 0);
    const ordre = [];
    for (;;) {
      let k = -1;
      nouvelles.forEach((file, i) => {
        const r = file[positions[i]];
        if (r && (k === -1 || r.e.date < nouvelles[k][positions[k]].e.date)) k = i;
      });
      if (k === -1) break;
      ordre.push(nouvelles[k][positions[k]++]);
    }

    const ajout = [];
    let precedent = lignes.length > 0 ? sha256(lignes.at(-1)) : null;
    let derniere = enveloppes.at(-1)?.date ?? null;
    for (const r of ordre) {
      const numero = lignes.length + ajout.length + 1;
      const partielle = { ...r.partielle };
      if (partielle.decision) {
        const vise = numeros.get(r.cleVisee);
        if (!vise) {
          const visee = { kit: `sa remise, ${r.e.remise}`, point: `sa présentation, ${r.e.presentation}` }[r.e.sorte] ?? `son refus, ${r.e.refus}`;
          erreurs.push(`${r.s.chemin}, enregistrement ${r.e.n} : ${visee}, n'a pas d'enveloppe`);
          continue;
        }
        partielle.decision = { valeur: partielle.decision.valeur, vise };
      }
      const date = derniere !== null && partielle.date < derniere ? derniere : partielle.date;
      const enveloppe = { schema: SCHEMA, numero, systeme: { nom: f.systeme, version: r.s.version }, instance, ...partielle, date, precedent };
      const ecarts = controlerEnveloppe(enveloppe);
      if (ecarts.length > 0) {
        erreurs.push(...ecarts.map((e) => `${r.s.chemin}, enregistrement ${r.e.n} : ${e}`));
        continue;
      }
      const ligne = ligneDe(enveloppe);
      ajout.push(ligne);
      numeros.set(r.cle, numero);
      precedent = sha256(ligne);
      derniere = date;
    }
    ecritures.push({ f, ajout, total: lignes.length + ajout.length, precedent });
  }
  if (erreurs.length > 0) return refus(erreurs.map((e) => `enveloppe refusée, ${e} : rien n'est écrit`));

  if (selTire && ecritures.some((w) => w.ajout.length > 0)) {
    try {
      mkdirSync(dirname(chemin), { recursive: true });
      writeFileSync(chemin, `${sel}\n`, { mode: 0o600, flag: 'wx' });
    } catch {
      return refus([`sel de l'instance impossible à écrire dans <git-common-dir>/${SEL} : rien n'est écrit`]);
    }
  }
  for (const w of ecritures.filter((x) => x.ajout.length > 0)) {
    mkdirSync(dirname(join(projet, w.f.journal)), { recursive: true });
    appendFileSync(join(projet, w.f.journal), `${w.ajout.join('\n')}\n`);
    writeFileSync(join(projet, teteDe(w.f.journal)), `${JSON.stringify({ schema: SCHEMA, numero: w.total, empreinte: w.precedent })}\n`);
  }
  return {
    erreurs: [],
    journaux: ecritures.map((w) => ({ journal: w.f.journal, systeme: w.f.systeme, ajoutees: w.ajout.length, total: w.total })),
    selTire: selTire && ecritures.some((w) => w.ajout.length > 0),
  };
}

// ---- Vérification et état ----

/** Écarts des deux journaux du binôme dans le projet ; avec le sel, l'instance doit être la sienne. */
export function verifier(projet = '.') {
  const lu = lireSel(projet);
  const erreurs = [];
  for (const journal of JOURNAUX) {
    const { enveloppes, erreurs: ecarts } = lireJournal(projet, journal);
    erreurs.push(...ecarts.map((e) => `${journal}, ${e}`));
    if (ecarts.length === 0 && lu.sel && enveloppes[0] && enveloppes[0].instance !== sha256(lu.sel)) erreurs.push(`${journal} : le sel de ce clone n'est pas celui de l'instance du journal`);
  }
  return erreurs;
}

/** Enveloppes de chaque journal du binôme, par type et par sujet, et leur vérification. */
export function etat(projet = '.') {
  const compter = (xs, cle) => {
    const res = {};
    for (const x of xs) res[cle(x)] = (res[cle(x)] ?? 0) + 1;
    return res;
  };
  return {
    journaux: Object.values(FORMATS).map((f) => {
      const { enveloppes } = lireJournal(projet, f.journal);
      const xs = enveloppes.filter(estObjet);
      return { journal: f.journal, systeme: f.systeme, enveloppes: xs.length, derniere: xs.at(-1)?.date ?? null, parType: compter(xs, (x) => x.type), parSujet: compter(xs, (x) => x.sujet) };
    }),
    verification: verifier(projet),
  };
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node export-binome.mjs exporter [--projet <dossier>] <fichier>...',
  '  node export-binome.mjs verifier [--projet <dossier>]',
  '  node export-binome.mjs etat [--projet <dossier>] [--json]',
].join('\n');

const enLigne = (compte) => Object.entries(compte).sort(([a], [b]) => parCodePoint(a, b)).map(([k, n]) => `${k} ${n}`).join(' · ') || 'aucune';

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const options = { fichiers: [] };
  for (let k = 0; k < reste.length; k++) {
    if (reste[k] === '--json' && commande === 'etat') options.json = true;
    else if (reste[k] === '--projet' && reste[k + 1] !== undefined) options.projet = reste[++k];
    else if (commande === 'exporter' && !reste[k].startsWith('--')) options.fichiers.push(reste[k]);
    else {
      erreur(USAGE);
      return 2;
    }
  }
  const projet = options.projet ?? '.';
  if (commande === 'exporter') {
    if (options.fichiers.length === 0) {
      erreur(USAGE);
      return 2;
    }
    const r = exporter({ projet, fichiers: options.fichiers });
    if (r.erreurs.length > 0) {
      for (const e of r.erreurs) erreur(`REFUS  ${e}`);
      return 1;
    }
    if (r.selTire) sortie(`sel de l'instance tiré et gardé dans <git-common-dir>/${SEL}, hors de l'arbre de travail : ni versionné ni exporté ; un autre clone du projet en aura besoin pour continuer ses journaux`);
    for (const j of r.journaux) {
      sortie(j.ajoutees === 0
        ? `aucun enregistrement nouveau : ${j.journal} inchangé, ${pluriel(j.total, 'enveloppe')}`
        : `${pluriel(j.ajoutees, 'enveloppe')} ajoutée${j.ajoutees > 1 ? 's' : ''} à ${j.journal}, ${j.total} en tout ; à versionner avec ${teteDe(j.journal)}`);
    }
    return 0;
  }
  if (commande === 'verifier') {
    const erreurs = verifier(projet);
    if (erreurs.length > 0) {
      for (const e of erreurs) erreur(`ALTÉRÉ  ${e}`);
      return 1;
    }
    sortie(`journaux du binôme intacts : ${JOURNAUX.join(', ')}, au schéma ${SCHEMA}, chaîne et tête intactes`);
    return 0;
  }
  if (commande === 'etat') {
    const e = etat(projet);
    if (options.json) sortie(JSON.stringify(e, null, 2));
    else {
      for (const j of e.journaux) {
        sortie(`${j.journal} : ${pluriel(j.enveloppes, 'enveloppe')}${j.derniere ? `, la dernière datée ${j.derniere}` : ''}`);
        sortie(`  par type : ${enLigne(j.parType)}`);
        sortie(`  par sujet : ${enLigne(j.parSujet)}`);
      }
      for (const v of e.verification) erreur(`ALTÉRÉ  ${v}`);
    }
    return e.verification.length > 0 ? 1 : 0;
  }
  erreur(USAGE);
  return 2;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
