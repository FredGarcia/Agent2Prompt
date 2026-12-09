#!/usr/bin/env node
// Campagne de mesure de la valeur de la méthode C7E (orchestrateur-c7e, D9, depuis 3.9.0). Il se lance depuis le
// clone du dépôt Agent2Prompt ; l'IA de l'orchestrateur ne l'exécute pas d'elle-même : elle en donne les commandes
// au développeur, et n'évalue aucun ticket de la campagne.
//
// Une campagne vit dans le projet, docs/c7e/campagnes/<nom>/. Son plan, plan.json, au format fermé
// orchestrateur.campagne/1, porte des paires de tickets comparables en complexité et en criticité, l'un traité avec
// la méthode, l'autre sans, ceux qui les traitent et la version de la méthode ; le développeur le ratifie avant
// toute évaluation, et sa ratification le scelle par une empreinte. Chaque ticket a son évaluation,
// evaluations/<CLÉ>.md, au format fermé orchestrateur.evaluation/1, écrite par un évaluateur indépendant, une
// personne ou un autre modèle, qui mesure Q et R sur ce qui a été livré. Le verdict se rend par indicateur, une
// fois toutes les paires du plan évaluées, par le test du signe exact, unilatéral, au seuil de 5 % ; il est
// indécidable sous dix paires évaluées. Avant, l'outil ne dit que l'avancement : pas d'arrêt opportun.
//
// L'outil ne lit que la campagne ; il ne modifie ni fiche, ni ticket, ni évaluation, et n'écrit que la
// ratification du plan, à la commande ratifier, et resultat.md, avec sa méthode, ses limites et ses données, à la
// demande, une fois la campagne close ; verifier refuse un résultat qui n'est pas celui qu'il regénère. Il ne
// commite rien.
//
// Usage :
//   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs ratifier --campagne <nom> --par <nom> [--date AAAA-MM-JJ] [--projet <dossier>]
//   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs verifier [--campagne <nom>] [--projet <dossier>]
//   node <dépôt>/specs/orchestrateur-c7e/outils/campagne.mjs mesurer --campagne <nom> [--ecrire] [--json] [--projet <dossier>]
// <dossier> : le dépôt de tickets, par défaut le dossier courant ; depuis 3.12.0, ratifier et mesurer --ecrire
// vérifient d'abord sa garde (D14.INV-3). Codes de sortie : 0 ; 1 pour un refus ; 2 pour un usage incorrect. Node 20 ou plus récent, modules natifs uniquement.

import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifierDepotDeTickets } from './depots.mjs';

export const CAMPAGNES = 'docs/c7e/campagnes';
export const FORMAT_CAMPAGNE = 'orchestrateur.campagne/1';
export const FORMAT_EVALUATION = 'orchestrateur.evaluation/1';
export const FORMAT_RESULTAT = 'orchestrateur.resultat/1';
export const PLAN = 'plan.json';
export const EVALUATIONS = 'evaluations';
export const RESULTAT = 'resultat.md';
/** Paires évaluées sous lesquelles un indicateur est indécidable. */
export const SEUIL_PAIRES = 10;
/** Seuil unilatéral du test du signe : un vingtième, soit 5 %. */
const ALPHA = { num: 1n, den: 20n };

const NIVEAUX = ['faible', 'moyenne', 'haute'];
const CONDITIONS = ['avec', 'sans'];
// Rôle de l'évaluateur → clé qui le désigne : une personne par son nom, un modèle par son nom déclaré.
const EVALUATEURS = { evaluateur: 'nom', 'observateur-externe': 'modele' };
const INDICATEURS = { Q: 'qualité', R: 'maîtrise des risques' };
const VERDICTS = {
  observe: 'effet observé',
  'non-observe': 'effet non observé',
  contraire: 'effet contraire',
  indecidable: `indécidable, moins de ${SEUIL_PAIRES} paires évaluées`,
};
const CLES_PLAN = ['format', 'nom', 'methode', 'traitants', 'paires', 'ratification'];
const CLES_PAIRE = ['id', 'avec', 'sans', 'complexite', 'criticite'];
const CLES_RATIFICATION = ['par', 'date', 'empreinte'];
const CLES_EVALUATION = ['format', 'campagne', 'paire', 'ticket', 'condition', 'date', 'evaluateur', 'modele', 'nom', 'conventions', 'cas-limites', 'dependances'];
const COMPTES = ['conventions', 'cas-limites', 'dependances'];

const NOM_CAMPAGNE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ID_PAIRE = /^P\d{2,3}$/;
const CLE = /^[A-Z][A-Z0-9]*-\d+$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const EMPREINTE = /^[0-9a-f]{64}$/;
const MODELE = /^[a-z0-9][a-z0-9.-]*$/;
const COMPTE = /^(\d+)\/(\d+)$/;

const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
const parCodePoint = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const jourValide = (j) => {
  if (typeof j !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(j)) return false;
  const d = new Date(`${j}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === j;
};
const personne = (s) => s.normalize('NFC').trim().toLowerCase();
const nomValide = (s) => typeof s === 'string' && s.trim() !== '' && s.length <= 100 && !/[\n|]/.test(s);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
export const milliemes = (f) => (f === null ? null : Math.round((1000 * f.p) / f.q));
const decimal = (m) => (m === null ? '—' : (m / 1000).toFixed(3).replace('.', ','));
const aujourdhui = () => new Date().toISOString().slice(0, 10);

export const sha256 = (texte) => createHash('sha256').update(texte, 'utf8').digest('hex');

/** JSON canonique : clés triées par point de code, sans espace. */
export function canonique(x) {
  if (Array.isArray(x)) return `[${x.map(canonique).join(',')}]`;
  if (estObjet(x)) return `{${Object.keys(x).sort(parCodePoint).map((k) => `${JSON.stringify(k)}:${canonique(x[k])}`).join(',')}}`;
  return JSON.stringify(x);
}

/** Empreinte que scelle la ratification : la méthode, les traitants et les paires du plan. */
export function empreinteDuPlan(plan) {
  return sha256(canonique({ methode: plan.methode, paires: plan.paires, traitants: plan.traitants }));
}

// ---- Plan : orchestrateur.campagne/1 ----

/**
 * Contrôle un plan, lu en JSON, rangé dans le dossier `dossier`. Rend les erreurs ; un plan non ratifié est
 * conforme, mais aucune évaluation ne s'y rapporte.
 */
export function controlerPlan(plan, dossier) {
  const erreurs = [];
  if (!estObjet(plan)) return ['un objet JSON est attendu'];
  for (const k of Object.keys(plan)) if (!CLES_PLAN.includes(k)) erreurs.push(`clé inconnue ${k}`);
  for (const k of CLES_PLAN.slice(0, 5)) if (!(k in plan)) erreurs.push(`clé requise absente ${k}`);
  if (erreurs.length > 0) return erreurs;
  if (plan.format !== FORMAT_CAMPAGNE) erreurs.push(`format « ${plan.format} », attendu ${FORMAT_CAMPAGNE}`);
  if (typeof plan.nom !== 'string' || !NOM_CAMPAGNE.test(plan.nom)) erreurs.push(`nom « ${plan.nom} » : minuscules, chiffres et tirets`);
  else if (plan.nom !== dossier) erreurs.push(`nom « ${plan.nom} » : celui de son dossier, ${dossier}`);
  if (typeof plan.methode !== 'string' || !VERSION.test(plan.methode)) erreurs.push(`methode « ${plan.methode} » : la version de l'orchestrateur qui traite les tickets avec la méthode`);
  if (!Array.isArray(plan.traitants) || plan.traitants.length === 0) erreurs.push('traitants : au moins un, une personne par son nom ou un modèle par le sien');
  else {
    const vus = new Set();
    for (const t of plan.traitants) {
      const cles = estObjet(t) ? Object.keys(t) : [];
      if (cles.length !== 1 || !['nom', 'modele'].includes(cles[0])) {
        erreurs.push(`traitant ${JSON.stringify(t)} : { "nom": … } pour une personne, { "modele": … } pour un modèle`);
        continue;
      }
      const v = t[cles[0]];
      if (cles[0] === 'nom' ? !nomValide(v) : typeof v !== 'string' || !MODELE.test(v)) erreurs.push(`traitant ${JSON.stringify(t)} : ${cles[0] === 'nom' ? 'un nom' : 'un modèle, en minuscules, chiffres, points et tirets'}`);
      const cle = `${cles[0]}:${typeof v === 'string' ? personne(v) : v}`;
      if (vus.has(cle)) erreurs.push(`traitant ${JSON.stringify(t)} : deux fois`);
      vus.add(cle);
    }
  }
  if (!Array.isArray(plan.paires) || plan.paires.length === 0) erreurs.push('paires : au moins une');
  else {
    const ids = new Set();
    const tickets = new Set();
    for (const p of plan.paires) {
      if (!estObjet(p)) {
        erreurs.push(`paire ${JSON.stringify(p)} : un objet`);
        continue;
      }
      const id = typeof p.id === 'string' ? p.id : JSON.stringify(p.id);
      const cles = Object.keys(p);
      for (const k of cles) if (!CLES_PAIRE.includes(k)) erreurs.push(`paire ${id} : clé inconnue ${k}`);
      for (const k of CLES_PAIRE) if (!cles.includes(k)) erreurs.push(`paire ${id} : clé requise absente ${k}`);
      if (!ID_PAIRE.test(p.id ?? '')) erreurs.push(`paire ${id} : identifiant P suivi de deux ou trois chiffres`);
      else if (ids.has(p.id)) erreurs.push(`paire ${id} : deux fois`);
      ids.add(p.id);
      for (const c of CONDITIONS) {
        if (!CLE.test(p[c] ?? '')) erreurs.push(`paire ${id} : ${c} « ${p[c]} », la clé d'un ticket`);
        else if (tickets.has(p[c])) erreurs.push(`paire ${id} : le ticket ${p[c]} figure déjà dans le plan ; chaque ticket une seule fois`);
        else tickets.add(p[c]);
      }
      for (const k of ['complexite', 'criticite']) if (!NIVEAUX.includes(p[k])) erreurs.push(`paire ${id} : ${k} « ${p[k]} », ${NIVEAUX.join(', ')}`);
    }
  }
  if ('ratification' in plan) {
    const r = plan.ratification;
    const cles = estObjet(r) ? Object.keys(r) : null;
    if (!cles || cles.length !== CLES_RATIFICATION.length || !CLES_RATIFICATION.every((k) => cles.includes(k))) erreurs.push('ratification : par, date et empreinte, rien d\'autre');
    else {
      if (!nomValide(r.par)) erreurs.push('ratification : par, le nom du développeur');
      if (!jourValide(r.date)) erreurs.push(`ratification : date « ${r.date} », AAAA-MM-JJ`);
      if (!EMPREINTE.test(r.empreinte ?? '')) erreurs.push('ratification : empreinte, 64 chiffres hexadécimaux');
      else if (erreurs.length === 0 && r.empreinte !== empreinteDuPlan(plan)) erreurs.push('plan changé depuis sa ratification : ses paires, ses traitants ou sa méthode ne sont plus ceux qu\'elle a scellés');
    }
  }
  return erreurs;
}

// ---- Évaluation : orchestrateur.evaluation/1 ----

/** Un compte « n/d », 0 ≤ n ≤ d, ou null. */
function compte(texte) {
  const m = COMPTE.exec(texte ?? '');
  if (!m) return null;
  const [n, d] = [Number(m[1]), Number(m[2])];
  return n <= d && Number.isSafeInteger(d) ? { n, d } : null;
}

/**
 * Contrôle une évaluation, texte du fichier `nom`, par rapport au plan ratifié de sa campagne. Rend l'en-tête, avec
 * ses comptes lus, et les erreurs.
 */
export function controlerEvaluation(texte, nom, plan) {
  const lignes = texte.replace(/^﻿/, '').replace(/\r\n/g, '\n').split('\n');
  if (lignes[0] !== '---') return { entete: null, erreurs: ['en-tête absent : l\'évaluation commence par ---'] };
  const fin = lignes.indexOf('---', 1);
  if (fin === -1) return { entete: null, erreurs: ['en-tête non fermé par ---'] };
  const entete = {};
  const erreurs = [];
  for (const ligne of lignes.slice(1, fin)) {
    const m = /^([a-z-]+): (.+)$/.exec(ligne);
    if (!m) {
      erreurs.push(`ligne d'en-tête mal formée : « ${ligne} »`);
      continue;
    }
    const [, cle, valeur] = m;
    if (!CLES_EVALUATION.includes(cle)) erreurs.push(`clé inconnue ${cle}`);
    if (cle in entete) erreurs.push(`clé répétée ${cle}`);
    entete[cle] = valeur;
  }
  for (const k of ['format', 'campagne', 'paire', 'ticket', 'condition', 'date', 'evaluateur', ...COMPTES]) if (!(k in entete)) erreurs.push(`clé requise absente ${k}`);
  if (erreurs.length > 0) return { entete, erreurs };
  if (entete.format !== FORMAT_EVALUATION) erreurs.push(`format « ${entete.format} », attendu ${FORMAT_EVALUATION}`);
  if (entete.campagne !== plan.nom) erreurs.push(`campagne « ${entete.campagne} » : celle de son dossier, ${plan.nom}`);
  const paire = plan.paires.find((p) => p.id === entete.paire);
  if (!paire) erreurs.push(`paire « ${entete.paire} » : absente du plan`);
  if (!CONDITIONS.includes(entete.condition)) erreurs.push(`condition « ${entete.condition} » : avec ou sans`);
  else if (paire && paire[entete.condition] !== entete.ticket) erreurs.push(`ticket « ${entete.ticket} » : la paire ${paire.id} traite ${paire[entete.condition]} ${entete.condition} la méthode`);
  if (nom !== `${entete.ticket}.md`) erreurs.push(`nom du fichier : ${entete.ticket}.md, celui de son ticket`);
  if (!jourValide(entete.date)) erreurs.push(`date « ${entete.date} » : AAAA-MM-JJ`);
  else if (plan.ratification && entete.date < plan.ratification.date) erreurs.push(`date ${entete.date} : avant la ratification du plan, le ${plan.ratification.date}`);
  // L'évaluateur : une personne nommée ou un modèle déclaré, indépendant de ceux qui ont traité les tickets.
  const cle = EVALUATEURS[entete.evaluateur];
  if (!cle) erreurs.push(`evaluateur « ${entete.evaluateur} » : evaluateur, une personne, ou observateur-externe, un modèle`);
  else {
    const autre = cle === 'nom' ? 'modele' : 'nom';
    if (!(cle in entete)) erreurs.push(`${cle} : requis pour l'évaluateur ${entete.evaluateur}`);
    if (autre in entete) erreurs.push(`${autre} : pas pour l'évaluateur ${entete.evaluateur}`);
    if (cle === 'modele' && 'modele' in entete) {
      if (!MODELE.test(entete.modele)) erreurs.push(`modele « ${entete.modele} » : en minuscules, chiffres, points et tirets`);
      else if (plan.traitants.some((t) => t.modele === entete.modele)) erreurs.push(`évaluateur non indépendant : le modèle ${entete.modele} a traité des tickets de la campagne`);
    }
    if (cle === 'nom' && 'nom' in entete) {
      const p = personne(entete.nom);
      if (plan.traitants.some((t) => t.nom !== undefined && personne(t.nom) === p)) erreurs.push('évaluateur non indépendant : cette personne a traité des tickets de la campagne');
      else if (plan.ratification && personne(plan.ratification.par) === p) erreurs.push('évaluateur non indépendant : cette personne a ratifié le plan');
    }
  }
  const lus = {};
  for (const k of COMPTES) {
    lus[k] = compte(entete[k]);
    if (!lus[k]) erreurs.push(`${k} « ${entete[k]} » : n/d, deux entiers, n au plus d`);
  }
  const corps = lignes.slice(fin + 1).filter((l) => l.trim() !== '');
  if (corps[0] !== '## Constats' || corps.length < 2) erreurs.push('corps : ## Constats, puis les points de l\'évaluateur');
  return { entete: { ...entete, comptes: lus }, erreurs };
}

// ---- Lecture d'une campagne ----

const dossierDe = (projet, nom) => join(projet, ...CAMPAGNES.split('/'), nom);

/**
 * Lecteur des fichiers d'un projet, chemins relatifs à sa racine, en « / » : sur le disque par défaut. L'export de
 * l'orchestrateur (D12, depuis 3.10.0) en passe un autre, qui lit les campagnes commitées.
 */
export function lecteurDisque(projet = '.') {
  const chemin = (rel) => join(projet, ...rel.split('/'));
  const entrees = (rel, dossiers) => (existsSync(chemin(rel)) && statSync(chemin(rel)).isDirectory()
    ? readdirSync(chemin(rel)).filter((n) => statSync(join(chemin(rel), n)).isDirectory() === dossiers).sort(parCodePoint)
    : []);
  return {
    existe: (rel) => existsSync(chemin(rel)),
    lire: (rel) => lire(chemin(rel)),
    dossiers: (rel) => entrees(rel, true),
    fichiers: (rel) => entrees(rel, false),
  };
}

/** Les campagnes du projet, par leur dossier. */
export function campagnes(projet = '.', lecteur = lecteurDisque(projet)) {
  return lecteur.dossiers(CAMPAGNES);
}

/** Lit une campagne : son plan, ses évaluations contrôlées et ses erreurs, chacune préfixée par son fichier. */
export function lireCampagne(projet, nom, lecteur = lecteurDisque(projet)) {
  const ici = `${CAMPAGNES}/${nom}`;
  const erreurs = [];
  if (!lecteur.existe(ici)) return { plan: null, evaluations: [], erreurs: [`${ici} : campagne absente`] };
  let plan = null;
  try {
    plan = JSON.parse(lecteur.lire(`${ici}/${PLAN}`));
  } catch {
    return { plan: null, evaluations: [], erreurs: [`${ici}/${PLAN} : absent ou illisible`] };
  }
  const duPlan = controlerPlan(plan, nom);
  erreurs.push(...duPlan.map((e) => `${ici}/${PLAN} : ${e}`));
  if (duPlan.length > 0) return { plan: null, evaluations: [], erreurs };
  const evaluations = [];
  const noms = lecteur.fichiers(`${ici}/${EVALUATIONS}`).filter((n) => n.endsWith('.md'));
  if (noms.length > 0 && !plan.ratification) erreurs.push(`${ici}/${EVALUATIONS}/ : des évaluations sans plan ratifié ; le plan se ratifie avant toute évaluation`);
  for (const n of noms) {
    const r = controlerEvaluation(lecteur.lire(`${ici}/${EVALUATIONS}/${n}`), n, plan);
    erreurs.push(...r.erreurs.map((e) => `${ici}/${EVALUATIONS}/${n} : ${e}`));
    if (r.erreurs.length === 0) evaluations.push({ fichier: n, entete: r.entete });
  }
  return { plan, evaluations, erreurs };
}

// ---- Mesure et verdict ----

/** Une part définie, n/d avec d > 0, en fraction exacte ; sinon null. */
const part = (c) => (c.d > 0 ? { p: c.n, q: c.d } : null);
/** Moyenne exacte des parts définies ; null si aucune ne l'est. */
function moyenne(parts) {
  const def = parts.filter(Boolean);
  if (def.length === 0) return null;
  let p = 0;
  let q = 1;
  for (const x of def) {
    p = p * x.q + x.p * q;
    q *= x.q;
  }
  return { p, q: q * def.length };
}
const signe = (a, b) => Math.sign(a.p * b.q - b.p * a.q);

/** Q et R d'une évaluation, en fractions exactes : Q, moyenne des parts définies des conventions et des cas limites ; R, celle des dépendances. */
export function indicateurs(entete) {
  const c = entete.comptes;
  return { Q: moyenne([part(c.conventions), part(c['cas-limites'])]), R: part(c.dependances) };
}

/** P(X ≥ k), X binomiale (n, 1/2), en fraction exacte { num, den } de BigInt. */
export function queue(n, k) {
  let c = 1n;
  let s = 0n;
  for (let i = 0; i <= n; i++) {
    if (i >= k) s += c;
    c = (c * BigInt(n - i)) / BigInt(i + 1);
  }
  return { num: s, den: 2n ** BigInt(n) };
}

/** Victoires requises sur n paires non égales, au seuil unilatéral de 5 % ; null si aucune n'y suffit. */
export function seuil(n) {
  for (let k = 0; k <= n; k++) {
    const q = queue(n, k);
    if (q.num * ALPHA.den <= ALPHA.num * q.den) return k;
  }
  return null;
}

const enNombre = (f) => Number((f.num * 1_000_000n) / f.den) / 1_000_000;

/** Verdict d'un indicateur sur ses paires comparables : victoires de la méthode, de la base, égalités. */
export function verdict({ methode, base, egalites }) {
  const evaluees = methode + base + egalites;
  const n = methode + base;
  const k = n > 0 ? seuil(n) : null;
  const p = n > 0 ? enNombre(queue(n, Math.max(methode, base))) : 1;
  if (evaluees < SEUIL_PAIRES) return { evaluees, n, seuil: k, p, verdict: 'indecidable' };
  if (k !== null && methode >= k) return { evaluees, n, seuil: k, p, verdict: 'observe' };
  if (k !== null && base >= k) return { evaluees, n, seuil: k, p, verdict: 'contraire' };
  return { evaluees, n, seuil: k, p, verdict: 'non-observe' };
}

/**
 * Mesure une campagne. Tant qu'une paire du plan attend une évaluation, rend l'avancement seul, sans signe ni
 * verdict ; une fois toutes les paires évaluées, le verdict de Q et de R, et les données.
 */
export function mesurer({ projet = '.', campagne, lecteur = lecteurDisque(projet) } = {}) {
  const lu = lireCampagne(projet, campagne, lecteur);
  if (lu.erreurs.length > 0) return { erreurs: lu.erreurs };
  const { plan, evaluations } = lu;
  if (!plan.ratification) return { erreurs: [`${CAMPAGNES}/${campagne}/${PLAN} : plan non ratifié ; commande ratifier`] };
  const parTicket = new Map(evaluations.map((e) => [e.entete.ticket, e.entete]));
  const completes = plan.paires.filter((p) => parTicket.has(p.avec) && parTicket.has(p.sans));
  const evaluateurs = [...new Set(evaluations.map((e) => (e.entete.evaluateur === 'evaluateur' ? `evaluateur ${e.entete.nom.trim()}` : `observateur-externe ${e.entete.modele}`)))].sort(parCodePoint);
  const r = {
    erreurs: [],
    campagne: plan.nom,
    methode: plan.methode,
    ratification: { par: plan.ratification.par, date: plan.ratification.date, empreinte: plan.ratification.empreinte },
    paires: { plan: plan.paires.length, evaluees: completes.length },
    close: completes.length === plan.paires.length,
    evaluateurs,
    indicateurs: null,
    donnees: null,
  };
  if (!r.close) return r;
  const comptes = { Q: { methode: 0, base: 0, egalites: 0 }, R: { methode: 0, base: 0, egalites: 0 } };
  r.donnees = plan.paires.map((p) => {
    const [a, s] = [indicateurs(parTicket.get(p.avec)), indicateurs(parTicket.get(p.sans))];
    const ligne = { paire: p.id, complexite: p.complexite, criticite: p.criticite, avec: p.avec, sans: p.sans };
    for (const i of Object.keys(INDICATEURS)) {
      ligne[i] = { avec: milliemes(a[i]), sans: milliemes(s[i]) };
      if (a[i] === null || s[i] === null) continue;
      const d = signe(a[i], s[i]);
      comptes[i][d > 0 ? 'methode' : d < 0 ? 'base' : 'egalites']++;
    }
    return ligne;
  });
  r.indicateurs = Object.fromEntries(Object.keys(INDICATEURS).map((i) => [i, { ...comptes[i], ...verdict(comptes[i]) }]));
  return r;
}

const enP = (p) => p.toFixed(3).replace('.', ',');

/** Le texte de resultat.md : il se regénère à l'identique depuis la campagne close. */
export function texteDuResultat(r) {
  const ligneVerdict = (i) => {
    const x = r.indicateurs[i];
    const s = x.seuil === null ? '—' : `${x.seuil} sur ${x.n}`;
    return `| ${i}, ${INDICATEURS[i]} | ${x.evaluees} | ${x.methode} | ${x.base} | ${x.egalites} | ${s} | ${enP(x.p)} | ${VERDICTS[x.verdict]} |`;
  };
  return [
    `# Résultat de la campagne ${r.campagne}`,
    '',
    `Format \`${FORMAT_RESULTAT}\`, écrit par \`campagne.mjs mesurer --ecrire\` : il se regénère à l'identique depuis la campagne, et \`verifier\` refuse toute autre version.`,
    '',
    `- Méthode C7E : version ${r.methode}.`,
    `- Plan : ratifié le ${r.ratification.date} par ${r.ratification.par}, empreinte \`${r.ratification.empreinte.slice(0, 12)}\` ; ${pluriel(r.paires.plan, 'paire')}, toutes évaluées.`,
    `- Évaluateurs : ${r.evaluateurs.join(' ; ')}.`,
    '',
    '## Verdict',
    '',
    '| Indicateur | Paires évaluées | Méthode devant | Base devant | Égalités | Seuil | p | Verdict |',
    '|---|---|---|---|---|---|---|---|',
    ...Object.keys(INDICATEURS).map(ligneVerdict),
    '',
    '## Méthode',
    '',
    `Pour chaque paire, le signe de la différence entre le ticket traité avec la méthode et celui traité sans, en Q et en R ; les égalités sont écartées, et une paire où un indicateur n'est pas défini d'un côté ne compte pas pour lui. Test du signe exact, unilatéral, au seuil de 5 % : l'effet est observé quand la méthode l'emporte dans au moins le nombre de paires que le seuil exige, contraire quand c'est la base, non observé sinon ; il est indécidable sous ${SEUIL_PAIRES} paires évaluées. Q est la moyenne des parts définies, conventions respectées sur applicables et cas limites couverts sur identifiés ; R, les dépendances couvertes sur identifiées ; une part sans dénominateur n'est pas définie. L'évaluateur mesure ces comptes sur ce qui a été livré, jamais dans la fiche.`,
    '',
    '## Limites',
    '',
    '- T, C et A, qui n\'existent qu\'avec une fiche, restent hors du verdict ; l\'indice V se lit dans chaque fiche, auto-évaluation de l\'équipe et de l\'IA.',
    '- Une paire rapproche deux tickets comparables, jamais le même ticket traité deux fois.',
    '- Le modèle d\'un évaluateur se déclare sans se prouver.',
    '- Le verdict vaut pour cette campagne : la méthode à cette version, ces tickets, ces évaluateurs.',
    '',
    '## Données',
    '',
    '| Paire | Complexité | Criticité | Ticket avec | Ticket sans | Q avec | Q sans | R avec | R sans |',
    '|---|---|---|---|---|---|---|---|---|',
    ...r.donnees.map((d) => `| ${d.paire} | ${d.complexite} | ${d.criticite} | ${d.avec} | ${d.sans} | ${decimal(d.Q.avec)} | ${decimal(d.Q.sans)} | ${decimal(d.R.avec)} | ${decimal(d.R.sans)} |`),
    '',
  ].join('\n');
}

/** Contrôle une campagne, ou toutes : plan, évaluations et, s'il existe, le résultat, qui doit être celui que l'outil regénère. */
export function verifier({ projet = '.', campagne, lecteur = lecteurDisque(projet) } = {}) {
  const noms = campagne === undefined ? campagnes(projet, lecteur) : [campagne];
  const erreurs = [];
  for (const nom of noms) {
    const lu = lireCampagne(projet, nom, lecteur);
    erreurs.push(...lu.erreurs);
    const resultat = `${CAMPAGNES}/${nom}/${RESULTAT}`;
    if (lu.erreurs.length > 0 || !lecteur.existe(resultat)) continue;
    const r = mesurer({ projet, campagne: nom, lecteur });
    if (r.erreurs.length > 0) erreurs.push(...r.erreurs);
    else if (!r.close) erreurs.push(`${resultat} : écrit avant que toutes les paires du plan soient évaluées`);
    else if (lecteur.lire(resultat) !== texteDuResultat(r)) erreurs.push(`${resultat} : n'est pas celui que l'outil regénère ; mesurer --ecrire`);
  }
  return { campagnes: noms, erreurs };
}

/**
 * Ratifie le plan d'une campagne : y inscrit le nom du développeur, la date et l'empreinte qui le scelle. Refusé si
 * le plan n'est pas conforme, ou si une évaluation existe déjà : un plan évalué ne change plus.
 */
export function ratifier({ projet = '.', campagne, par, date = aujourdhui() } = {}) {
  const g = verifierDepotDeTickets(projet);
  if (g.ecarts.length > 0) return { erreurs: g.ecarts.map((e) => `${e} : rien n'est écrit`) };
  const ici = `${CAMPAGNES}/${campagne}`;
  const dossier = dossierDe(projet, campagne);
  if (!nomValide(par ?? '')) return { erreurs: ['par : le nom du développeur qui ratifie'] };
  if (!jourValide(date)) return { erreurs: [`date « ${date} » : AAAA-MM-JJ`] };
  let plan;
  try {
    plan = JSON.parse(lire(join(dossier, PLAN)));
  } catch {
    return { erreurs: [`${ici}/${PLAN} : absent ou illisible`] };
  }
  const sous = join(dossier, EVALUATIONS);
  if (existsSync(sous) && readdirSync(sous).some((n) => n.endsWith('.md'))) return { erreurs: [`${ici} : des évaluations existent déjà ; un plan évalué ne se ratifie plus`] };
  const { ratification, ...sans } = estObjet(plan) ? plan : {};
  const erreurs = estObjet(plan) ? controlerPlan(sans, campagne) : controlerPlan(plan, campagne);
  if (erreurs.length > 0) return { erreurs: erreurs.map((e) => `${ici}/${PLAN} : ${e}`) };
  const scelle = { ...sans, ratification: { par: par.trim(), date, empreinte: empreinteDuPlan(sans) } };
  writeFileSync(join(dossier, PLAN), `${JSON.stringify(scelle, null, 2)}\n`);
  return { erreurs: [], ratification: scelle.ratification, deja: ratification !== undefined };
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node campagne.mjs ratifier --campagne <nom> --par <nom> [--date AAAA-MM-JJ] [--projet <dossier>]',
  '  node campagne.mjs verifier [--campagne <nom>] [--projet <dossier>]',
  '  node campagne.mjs mesurer --campagne <nom> [--ecrire] [--json] [--projet <dossier>]',
].join('\n');
const OPTIONS = {
  ratifier: { valeurs: ['--campagne', '--par', '--date', '--projet'], drapeaux: [], requises: ['campagne', 'par'] },
  verifier: { valeurs: ['--campagne', '--projet'], drapeaux: [], requises: [] },
  mesurer: { valeurs: ['--campagne', '--projet'], drapeaux: ['--ecrire', '--json'], requises: ['campagne'] },
};

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const regle = OPTIONS[commande];
  if (!regle) {
    erreur(USAGE);
    return 2;
  }
  const options = {};
  for (let k = 0; k < reste.length; k++) {
    const o = reste[k];
    if (regle.drapeaux.includes(o)) options[o.slice(2)] = true;
    else if (regle.valeurs.includes(o) && reste[k + 1] !== undefined) options[o.slice(2)] = reste[++k];
    else {
      erreur(USAGE);
      return 2;
    }
  }
  if (regle.requises.some((r) => options[r] === undefined)) {
    erreur(USAGE);
    return 2;
  }
  const projet = options.projet ?? '.';
  const refuser = (erreurs, prefixe = 'REFUS') => {
    for (const e of erreurs) erreur(`${prefixe}  ${e}`);
    return 1;
  };
  if (commande === 'ratifier') {
    const r = ratifier({ projet, campagne: options.campagne, par: options.par, date: options.date });
    if (r.erreurs.length > 0) return refuser(r.erreurs);
    sortie(`plan de la campagne ${options.campagne} ${r.deja ? 'ratifié de nouveau' : 'ratifié'} le ${r.ratification.date} par ${r.ratification.par}, scellé par l'empreinte ${r.ratification.empreinte.slice(0, 12)} ; à versionner avant la première évaluation`);
    return 0;
  }
  if (commande === 'verifier') {
    const r = verifier({ projet, campagne: options.campagne });
    if (r.erreurs.length > 0) return refuser(r.erreurs, 'ALTÉRÉ');
    sortie(r.campagnes.length === 0 ? 'aucune campagne' : `${pluriel(r.campagnes.length, 'campagne')} conforme${r.campagnes.length > 1 ? 's' : ''} : plan scellé, évaluations indépendantes, résultat fidèle s'il est écrit`);
    return 0;
  }
  const r = mesurer({ projet, campagne: options.campagne });
  if (r.erreurs.length > 0) return refuser(r.erreurs);
  if (options.ecrire) {
    const g = verifierDepotDeTickets(projet);
    if (g.ecarts.length > 0) return refuser(g.ecarts.map((e) => `${e} : rien n'est écrit`));
    if (!r.close) return refuser([`campagne en cours : ${r.paires.evaluees} paires évaluées sur ${r.paires.plan} ; le résultat s'écrit une fois toutes les paires évaluées`]);
    writeFileSync(join(dossierDe(projet, options.campagne), RESULTAT), texteDuResultat(r));
  }
  if (options.json) sortie(JSON.stringify(r, null, 2));
  else {
    sortie(`campagne ${r.campagne} : méthode C7E ${r.methode}, plan ratifié le ${r.ratification.date} par ${r.ratification.par} ; ${r.paires.evaluees} paires évaluées sur ${r.paires.plan}`);
    if (!r.close) sortie('  en cours : aucun signe ni verdict avant que toutes les paires du plan soient évaluées');
    else {
      for (const [i, x] of Object.entries(r.indicateurs)) {
        sortie(`  ${i}, ${INDICATEURS[i]} : méthode devant ${x.methode}, base devant ${x.base}, égalités ${x.egalites} ; seuil ${x.seuil === null ? '—' : `${x.seuil} sur ${x.n}`} ; p = ${enP(x.p)} : ${VERDICTS[x.verdict]}`);
      }
      if (options.ecrire) sortie(`écrit : ${CAMPAGNES}/${r.campagne}/${RESULTAT}, à versionner avec la campagne`);
    }
  }
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
