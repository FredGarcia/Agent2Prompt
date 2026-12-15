#!/usr/bin/env node
// Contexte d'un ticket pour l'orchestrateur C7E (orchestrateur-c7e, E8, D11.INV-7, depuis 3.13.0 ; EVOLUTION.md, EV39).
//
// Ce que l'IA charge pour résoudre un ticket se mesure avant de le résoudre, à deux bornes. À l'activation : le nom, la
// description et le corps du point d'entrée. Au plus : en plus, ce que l'orchestrateur lit pour le ticket, dans son
// ordre de lecture : la copie du projet du fichier d'invariants, les modules acceptable, qualification et referentiel,
// le référentiel du projet, le ticket, les documents de la clé, le socle et les référentiels des couches que le ticket
// touche, les deux tant que ses options n'en nomment aucune. Tailles en caractères ; tokens estimés à un pour quatre
// caractères, par la mesure du dépôt, tools/contexte.mjs. Le générateur de skills de ticket mesure l'orchestrateur par
// ces mêmes lectures.
//
// Le budget du ticket est celui du manifeste, `budget.ticket` ; sur le poste, le développeur l'ajuste à la demande et au
// périmètre de chaque ticket : `--budget <tokens>` pour un ticket, la variable C7E_BUDGET_TICKET pour tous. Ni le
// réglage ni l'outil n'écrivent rien : l'outil ne fait que lire. Au-delà du budget, l'IA propose au développeur de
// réduire le périmètre du ticket, de le découper, ou de relever son budget ; elle n'en change rien d'elle-même.
//
// Usage, depuis le dépôt de tickets, le clone du dépôt Agent2Prompt à la version du skill installé :
//   node <dépôt>/specs/orchestrateur-c7e/outils/contexte.mjs mesurer <CLÉ> [--budget <tokens>] [--json]
// Codes de sortie : 0 dans le budget, 1 au-delà, 2 pour un usage ou un réglage incorrect.

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { sourcePartagee } from '../../../tools/bundle.mjs';
import { annonce, corps, tokens } from '../../../tools/contexte.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SKILL = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n');
export const VARIABLE_DU_BUDGET = 'C7E_BUDGET_TICKET';
const CLE = /^[A-Z][A-Z0-9]*-\d+$/;
/** Les référentiels des couches, et les sections d'options de `ticket.toml` qui touchent chacune. */
const PILES = [['java', ['persistance', 'backend']], ['angular', ['frontend']]];
const nombre = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/** Le manifeste de l'orchestrateur, à sa version du clone. */
export const manifeste = () => JSON.parse(lire(join(SKILL, 'manifest.json')));

/** Le modèle du référentiel des méso-contrats, que l'installation écrit à l'identique dans le projet (module referentiel). */
export function modeleDuReferentiel() {
  return /^<!-- fichier : (\S+\.toml) -->\n```[a-z]*\n([\s\S]*?)\n```\n/m.exec(lire(join(SKILL, 'modules', 'referentiel', 'SKILL.md')))[2];
}

/** Les référentiels des couches qu'un ticket touche, d'après les sections de ses options ; les deux sans option. */
export function pilesDuTicket(ticket) {
  const sections = new Set([...(ticket ?? '').matchAll(/^\[\[?ticket\.([a-z_]+)\./gm)].map((m) => m[1]));
  const touchees = PILES.filter(([, couches]) => couches.some((c) => sections.has(c))).map(([pile]) => pile);
  return touchees.length > 0 ? touchees : PILES.map(([pile]) => pile);
}

/**
 * Ce que l'orchestrateur lit pour un ticket, au-delà de son activation, dans son ordre de lecture : des lectures
 * { id, texte, raison }, sans celles qui manquent. `projet` : le dépôt de tickets, ou null ; `ticket`, `documents` et
 * `piles`, quand l'appelant les connaît d'ailleurs, comme le générateur, de l'arbre d'un ticket : le texte de
 * `ticket.toml`, les chemins des documents de la clé, relatifs au projet, et les référentiels des couches.
 */
export function lecturesDuTicket({ cle, projet = null, ticket, documents, piles }) {
  const projetLu = (rel) => (projet && existsSync(join(projet, ...rel.split('/'))) ? lire(join(projet, ...rel.split('/'))) : null);
  const m = manifeste();
  const partage = (path) => lire(sourcePartagee(m.shared.find((s) => s.path === path), m.name));
  const texteDuTicket = ticket === undefined ? projetLu(`docs/demandes/${cle}/ticket.toml`) : ticket;
  const lesDocuments = documents ?? [`docs/demandes/${cle}/${cle}.feature`, `docs/demandes/${cle}/us.md`];
  const module = (nom, raison) => ({ id: `orchestrateur-c7e/modules/${nom}/SKILL.md`, texte: lire(join(SKILL, 'modules', nom, 'SKILL.md')), raison });
  return [
    { id: 'projet/docs/c7e/meso-contrats.md', texte: projetLu('docs/c7e/meso-contrats.md') ?? lire(join(SKILL, 'meso-contrats.md')), raison: "copie du projet du fichier d'invariants, lue au démarrage" },
    module('acceptable', "lu au premier lancement, et avant une action qu'un refus pourrait arrêter"),
    ...['qualification', 'referentiel'].map((nom) => module(nom, "lu à l'ouverture et à l'analyse de chaque ticket")),
    { id: 'projet/docs/c7e/referentiel-meso-contrats.toml', texte: projetLu('docs/c7e/referentiel-meso-contrats.toml') ?? modeleDuReferentiel(), raison: "référentiel du projet, écrit à l'identique du modèle à l'installation" },
    { id: `projet/docs/demandes/${cle}/ticket.toml`, texte: texteDuTicket, raison: 'le ticket, une instance du référentiel' },
    ...lesDocuments.map((rel) => ({ id: `projet/${rel}`, texte: projetLu(rel), raison: 'documents de la clé' })),
    { id: 'orchestrateur-c7e/socle/SKILL.md', texte: partage('socle/SKILL.md'), raison: 'socle, quand le ticket touche son domaine' },
    ...(piles ?? pilesDuTicket(texteDuTicket)).map((pile) => ({ id: `orchestrateur-c7e/references/${pile}.md`, texte: partage(`references/${pile}.md`), raison: "référentiel d'une couche que le ticket touche" })),
  ].filter((l) => l.texte !== null && l.texte !== undefined);
}

/** Le contexte d'un ticket, à deux bornes : à l'activation, puis au plus, chacune ses fichiers, ses caractères et ses tokens. */
export function contexteDuTicket(lectures) {
  const skill = lire(join(SKILL, 'SKILL.md'));
  const activation = [
    { id: 'orchestrateur-c7e : nom et description', taille: annonce(skill).length, raison: 'chargés au démarrage de Gemini CLI' },
    { id: 'orchestrateur-c7e/SKILL.md', taille: corps(skill).length, raison: 'corps du skill, à son activation' },
  ];
  const auPlus = [...activation, ...lectures.map((l) => ({ id: l.id, taille: l.texte.length, raison: l.raison }))];
  const borne = (fichiers) => {
    const caracteres = fichiers.reduce((n, f) => n + f.taille, 0);
    return { caracteres, tokens: tokens(caracteres), fichiers };
  };
  return { activation: borne(activation), au_plus: borne(auPlus) };
}

/**
 * Le budget du ticket : `--budget` pour ce ticket, sinon la variable C7E_BUDGET_TICKET du poste, sinon le manifeste.
 * Un réglage qui n'est pas un nombre entier positif de tokens est refusé.
 */
export function budgetDuTicket({ option, env = process.env } = {}) {
  const lu = (valeur, source) => {
    if (!/^[1-9]\d*$/.test(String(valeur).trim())) throw new Error(`${source} : « ${valeur} », un nombre entier positif de tokens attendu`);
    return Number(String(valeur).trim());
  };
  if (option !== undefined) return { tokens: lu(option, '--budget'), source: 'ticket, --budget' };
  const poste = env[VARIABLE_DU_BUDGET];
  if (poste !== undefined && poste !== '') return { tokens: lu(poste, VARIABLE_DU_BUDGET), source: `poste, ${VARIABLE_DU_BUDGET}` };
  const defaut = manifeste().budget?.ticket;
  if (!Number.isInteger(defaut)) throw new Error('manifest.json : budget.ticket absent');
  return { tokens: defaut, source: 'manifeste' };
}

/** La mesure d'un ticket du dépôt de tickets, contre son budget. */
export function mesurer({ cle, projet, budget }) {
  const contexte = contexteDuTicket(lecturesDuTicket({ cle, projet }));
  return { cle, version: manifeste().version, ...contexte, budget, tenu: contexte.au_plus.tokens <= budget.tokens };
}

/** La mesure en texte : une ligne par borne, une par fichier lu, puis le verdict. */
export function rapport(m) {
  const borne = (b) => `${nombre(b.caracteres)} car., ${nombre(b.tokens)} tokens`;
  return [
    `Contexte de ${m.cle}, orchestrateur-c7e ${m.version} : à l'activation, ${borne(m.activation)} ; au plus, ${borne(m.au_plus)}.`,
    ...m.au_plus.fichiers.map((f) => `- ${f.id} : ${nombre(f.taille)} car., ${f.raison}`),
    m.tenu
      ? `Dans le budget du ticket, ${nombre(m.budget.tokens)} tokens (${m.budget.source}).`
      : `Au-delà du budget du ticket, ${nombre(m.budget.tokens)} tokens (${m.budget.source}), de ${nombre(m.au_plus.tokens - m.budget.tokens)} tokens : réduire le périmètre du ticket, le découper, ou relever son budget, au choix du développeur.`,
  ].join('\n');
}

export function principal(argv, { sortie = console.log, erreur = console.error, env = process.env, projet = process.cwd() } = {}) {
  const usage = 'Usage : node contexte.mjs mesurer <CLÉ> [--budget <tokens>] [--json]';
  const [commande, ...reste] = argv;
  const o = { positionnels: [] };
  for (let i = 0; i < reste.length; i++) {
    const a = reste[i];
    if (a === '--json') o.json = true;
    else if (a === '--budget' && reste[i + 1] !== undefined) o.budget = reste[++i];
    else if (a.startsWith('--')) {
      erreur(`option inconnue ou sans valeur : ${a}\n${usage}`);
      return 2;
    } else o.positionnels.push(a);
  }
  if (commande !== 'mesurer' || o.positionnels.length !== 1 || !CLE.test(o.positionnels[0])) {
    erreur(usage);
    return 2;
  }
  let budget;
  try {
    budget = budgetDuTicket({ option: o.budget, env });
  } catch (e) {
    erreur(`ÉCART  ${e.message}`);
    return 2;
  }
  const m = mesurer({ cle: o.positionnels[0], projet, budget });
  sortie(o.json ? JSON.stringify(m, null, 2) : rapport(m));
  return m.tenu ? 0 : 1;
}

const estPrincipal = process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase();
if (estPrincipal) process.exitCode = principal(process.argv.slice(2));
