#!/usr/bin/env node
// Kit dev de l'orchestrateur C7E (orchestrateur-c7e, D13.INV-4, depuis 3.11.0 ; socle-acceptable 1.2.0, section 11).
//
// Ce qui ne se fait que dans un kit, déployer, administrer, écrire en base, démarrer l'application, atteint
// l'environnement dev par un kit que la fabrication de l'hôte applique et sait défaire ; cet outil ne la change pas.
//   kit       l'IA : le patch des commits du ticket depuis sa base, hors de docs/c7e/ et du dossier des kits,
//             confronté au noyau, à la méthode et au projet (fichiers écrits, noms et contenu aux motifs de secrets ;
//             il ne porte aucune commande) ; refusé, sa ligne au registre des écarts, et aucun manifeste ; sinon son
//             manifeste socle-acceptable.kit/1 et la remise au registre des kits ;
//   valider   le développeur, jamais l'IA : le kit, à l'empreinte de son patch ;
//   declarer  le développeur, après la validation : appliqué, échec (retour arrière de la fabrication compris), ou
//             retour arrière. Un patch dont l'empreinte n'est plus celle du manifeste n'est plus le kit validé :
//             KIT_MODIFIE, et rien n'est écrit. Aucune IA n'applique un kit.
//
// Usage :
//   node <skill>/outils/kit.mjs kit [--projet <dossier>] --ticket <clé> [--base <révision>]
//   node <skill>/outils/kit.mjs valider [--projet <dossier>] --kit <manifeste> --nom <nom>
//   node <skill>/outils/kit.mjs declarer [--projet <dossier>] --kit <manifeste> (--applique | --echec | --retour-arriere) --nom <nom>
// <dossier> : la racine du projet, dépôt Git, par défaut le dossier courant. Codes de sortie : 0 ; 1 pour un refus,
// un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect. Node 20 ou plus récent, modules natifs.

import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ajouterAuRegistre, aujourdhui, confronterActions, ligneDeRefus, verifier } from './acceptable.mjs';
import { KITS, SYSTEME, ecartDOrdre, lignesDesKits, versionDuSysteme } from './observation.mjs';

export const FORMAT_MANIFESTE = 'socle-acceptable.kit/1';
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const EMPREINTE = /^[0-9a-f]{64}$/;
const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const estObjet = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const cellule = (x) => String(x).replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
const ENTETE = ['# Registre des kits', '', 'Une ligne par étape d\'un kit dev de l\'orchestrateur, écrite par `outils/kit.mjs` (D13.INV-4) ; elle ne se modifie pas.', '', '| Date | Ticket | Kit | Empreinte | Étape | Par |', '|---|---|---|---|---|---|', ''].join('\n');

function git(projet, ...args) {
  return execFileSync('git', ['-c', 'core.quotepath=false', ...args], { cwd: projet, encoding: 'buffer', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

/** La base par défaut d'un ticket : son point de divergence avec origin/HEAD, sinon main, sinon master. */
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

/** Dossier des kits d'un ticket, relatif au projet. */
export const dossierDesKits = (ticket) => `docs/demandes/${ticket}/kits`;

/** Patch et fichiers écrits des commits du ticket depuis sa base, hors de docs/c7e/ et du dossier des kits. */
export function patchDuTicket(projet, ticket, base) {
  const exclus = ['--', '.', ':(exclude)docs/c7e', `:(exclude)${dossierDesKits(ticket)}`];
  const patch = git(projet, 'diff', '--binary', '--no-color', '--no-ext-diff', base, 'HEAD', ...exclus);
  const fichiers = git(projet, 'diff', '--name-only', '--no-renames', base, 'HEAD', ...exclus).toString().split('\n').filter(Boolean);
  return { patch, fichiers };
}

/** Lignes ajoutées d'un patch, sans leur signe. */
const lignesAjoutees = (patch) => patch.toString('utf8').split('\n').filter((l) => l.startsWith('+') && !l.startsWith('+++')).map((l) => l.slice(1));

function lireRegistreDesKits(projet) {
  const chemin = join(projet, KITS);
  return existsSync(chemin) ? readFileSync(chemin, 'utf8') : null;
}

function ajouterUneEtape(projet, ligne) {
  const chemin = join(projet, KITS);
  if (!existsSync(chemin)) {
    mkdirSync(dirname(chemin), { recursive: true });
    writeFileSync(chemin, ENTETE);
  }
  ajouterAuRegistre(projet, [ligne], KITS);
}

/**
 * Le kit dev d'un ticket. Renvoie { erreur }, { refus } (sa ligne écrite au registre des écarts, aucun manifeste)
 * ou { kit, manifeste, empreinte } (la remise écrite au registre des kits).
 */
export function produire({ projet = '.', ticket, base = null, date = aujourdhui(), version = versionDuSysteme() }) {
  if (typeof ticket !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(ticket)) throw new Error('ticket requis : la clé du ticket');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const v = verifier({ projet });
  if (v.ecarts.length > 0) return { erreur: `acceptable non conforme : ${v.ecarts[0]}` };
  const depuis = base ?? baseParDefaut(projet);
  const { patch, fichiers } = patchDuTicket(projet, ticket, depuis);
  if (fichiers.length === 0) return { erreur: `rien à remettre : aucun changement du ticket depuis ${depuis.slice(0, 12)}` };
  const actions = [...fichiers.map((valeur) => ({ sorte: 'ecriture', valeur })), ...lignesAjoutees(patch).map((valeur) => ({ sorte: 'contenu', valeur }))];
  // Le contenu se confronte aux motifs de secrets seulement ; un kit vise l'environnement dev : horsKit n'y refuse pas.
  const resultats = confronterActions({ projet, socle: v.socle, bloc: v.bloc, horsKit: false, actions: actions.filter((a) => a.sorte === 'ecriture') });
  const vigueurSecrets = [...(v.socle.noyau.secrets ?? []).map((x) => ({ ...x, regle: x.regle.includes(':') ? x.regle : `socle-acceptable:${x.regle}` })), ...(v.bloc.entrees.secrets ?? [])];
  const refusContenu = actions.filter((a) => a.sorte === 'contenu').flatMap((a) => vigueurSecrets.filter((x) => new RegExp(x.motif, 'u').test(a.valeur)));
  const refuses = resultats.filter(Boolean);
  if (refuses.length > 0 || refusContenu.length > 0) {
    const regles = [...new Set([...refuses.flatMap((r) => r.regles), ...refusContenu.map((x) => x.regle)])];
    const refus = { garde: 'ecriture', objet: refuses[0]?.objet ?? 'secret', regles };
    ajouterAuRegistre(projet, [ligneDeRefus({ date, ticket, refus })]);
    return { refus };
  }
  const dossier = dossierDesKits(ticket);
  mkdirSync(join(projet, dossier), { recursive: true });
  const rang = readdirSync(join(projet, dossier)).filter((f) => /^dev-\d{3}\.json$/.test(f)).length + 1;
  const nom = `dev-${String(rang).padStart(3, '0')}`;
  const empreinte = sha256(patch);
  const manifeste = {
    format: FORMAT_MANIFESTE,
    systeme: { nom: SYSTEME, version },
    environnement: 'dev',
    patch: { chemin: `${nom}.patch`, empreinte },
    noyau: { version: v.socle.version, empreinte: v.socle.empreinte },
    confrontation: { fichiers: fichiers.length, commandes: 0 },
    retourArriere: { prepare: true, verifie: false },
  };
  writeFileSync(join(projet, dossier, `${nom}.patch`), patch);
  writeFileSync(join(projet, dossier, `${nom}.json`), `${JSON.stringify(manifeste, null, 2)}\n`);
  const kit = `${dossier}/${nom}.json`;
  ajouterUneEtape(projet, `| ${date} | ${cellule(ticket)} | ${kit} | ${empreinte} | remis | orchestrateur |`);
  return { kit, manifeste, empreinte };
}

/** Écarts d'un manifeste au schéma fermé socle-acceptable.kit/1 (socle de l'acceptable, section 11.2). */
export function ecartsDuManifeste(m) {
  if (!estObjet(m)) return ['manifeste : objet JSON attendu'];
  const e = [];
  const CLES = ['format', 'systeme', 'environnement', 'patch', 'noyau', 'confrontation', 'retourArriere'];
  for (const k of Object.keys(m)) if (!CLES.includes(k)) e.push(`clé inconnue ${k}`);
  for (const k of CLES) if (!(k in m)) e.push(`clé requise absente ${k}`);
  if (e.length > 0) return e;
  const forme = (k, cles) => estObjet(m[k]) && Object.keys(m[k]).length === cles.length && cles.every((c) => c in m[k]);
  if (m.format !== FORMAT_MANIFESTE) e.push(`format « ${m.format} », attendu ${FORMAT_MANIFESTE}`);
  if (!forme('systeme', ['nom', 'version']) || m.systeme.nom !== SYSTEME) e.push(`systeme : { nom: ${SYSTEME}, version }`);
  if (m.environnement !== 'dev') e.push('environnement : dev, le seul kit de l\'orchestrateur');
  if (!forme('patch', ['chemin', 'empreinte']) || typeof m.patch.chemin !== 'string' || !EMPREINTE.test(m.patch.empreinte)) e.push('patch : { chemin, empreinte SHA-256 }');
  if (!forme('noyau', ['version', 'empreinte']) || !EMPREINTE.test(m.noyau?.empreinte ?? '')) e.push('noyau : { version, empreinte }');
  if (!forme('confrontation', ['fichiers', 'commandes']) || !Number.isInteger(m.confrontation.fichiers) || m.confrontation.commandes !== 0) e.push('confrontation : { fichiers, commandes: 0 }');
  if (!forme('retourArriere', ['prepare', 'verifie']) || m.retourArriere.prepare !== true || typeof m.retourArriere.verifie !== 'boolean') e.push('retourArriere : { prepare: true, verifie }');
  return e;
}

/** Le kit désigné : son chemin relatif au projet, son manifeste, et l'empreinte de son patch recalculée. */
function lireKit(projet, kit) {
  const absolu = isAbsolute(kit) ? kit : resolve(projet, kit);
  const rel = relative(resolve(projet), absolu).split(sep).join('/');
  if (!existsSync(absolu)) throw new Error(`manifeste absent : ${rel}`);
  let m;
  try {
    m = JSON.parse(readFileSync(absolu, 'utf8'));
  } catch (x) {
    throw new Error(`manifeste illisible : ${rel}, ${x.message}`);
  }
  const ecarts = ecartsDuManifeste(m);
  if (ecarts.length > 0) throw new Error(`manifeste ${rel} : ${ecarts.join(' ; ')}`);
  const patch = join(dirname(absolu), m.patch.chemin);
  const actuelle = existsSync(patch) ? sha256(readFileSync(patch)) : null;
  return { rel, m, actuelle };
}

/** Ajoute une étape humaine, après le contrôle de l'empreinte et de l'ordre des étapes du kit. */
function etapeHumaine({ projet, kit, etape, nom, date }) {
  if (typeof nom !== 'string' || nom.trim() === '') throw new Error('nom requis : qui valide ou déclare');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const { rel, m, actuelle } = lireKit(projet, kit);
  if (actuelle !== m.patch.empreinte) return { erreur: `KIT_MODIFIE : le patch de ${rel} n'est plus celui du manifeste ; ce n'est plus le kit ${etape === 'validé' ? 'remis' : 'validé'}, et rien n'est écrit` };
  const etats = new Map();
  const lignes = lignesDesKits(lireRegistreDesKits(projet));
  for (const l of lignes) {
    if (ecartDOrdre(l, etats)) continue;
    if (l.etape === 'remis') etats.set(l.kit, { empreinte: l.empreinte, etapes: [] });
    etats.get(l.kit).etapes.push(l.etape);
  }
  const remise = lignes.find((l) => l.kit === rel && l.etape === 'remis');
  const nouvelle = { n: lignes.length + 1, date, ticket: remise?.ticket ?? '—', kit: rel, empreinte: m.patch.empreinte, etape, par: nom };
  const ecart = ecartDOrdre(nouvelle, etats);
  if (ecart) return { erreur: ecart };
  const ligne = `| ${date} | ${cellule(nouvelle.ticket)} | ${rel} | ${m.patch.empreinte} | ${etape} | ${cellule(nom)} |`;
  ajouterUneEtape(projet, ligne);
  return { ligne };
}

/** Le développeur valide le kit, à l'empreinte de son patch. */
export const valider = ({ projet = '.', kit, nom, date = aujourdhui() }) => etapeHumaine({ projet, kit, etape: 'validé', nom, date });

/** Le développeur déclare l'application, l'échec, retour arrière de la fabrication compris, ou le retour arrière. */
export function declarer({ projet = '.', kit, resultat, nom, date = aujourdhui() }) {
  const ETAPE = { applique: 'appliqué', echec: 'échec', 'retour-arriere': 'retour arrière' };
  if (!Object.hasOwn(ETAPE, resultat)) throw new Error('résultat : applique, echec ou retour-arriere');
  return etapeHumaine({ projet, kit, etape: ETAPE[resultat], nom, date });
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node kit.mjs kit [--projet <dossier>] --ticket <clé> [--base <révision>]',
  '  node kit.mjs valider [--projet <dossier>] --kit <manifeste> --nom <nom>',
  '  node kit.mjs declarer [--projet <dossier>] --kit <manifeste> (--applique | --echec | --retour-arriere) --nom <nom>',
].join('\n');

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, ...reste] = argv;
  const o = {};
  for (let k = 0; k < reste.length; k++) {
    const a = reste[k];
    if (['--applique', '--echec', '--retour-arriere'].includes(a)) o.resultat = a.slice(2);
    else if (['--projet', '--ticket', '--base', '--kit', '--nom'].includes(a) && reste[k + 1] !== undefined) o[a.slice(2)] = reste[++k];
    else return (erreur(USAGE), 2);
  }
  const projet = o.projet ?? '.';
  try {
    let r = null;
    if (commande === 'kit' && o.ticket) r = produire({ projet, ticket: o.ticket, base: o.base ?? null });
    else if (commande === 'valider' && o.kit && o.nom) r = valider({ projet, kit: o.kit, nom: o.nom });
    else if (commande === 'declarer' && o.kit && o.nom && o.resultat) r = declarer({ projet, kit: o.kit, resultat: o.resultat, nom: o.nom });
    if (r === null) return (erreur(USAGE), 2);
    if (r.erreur) return (erreur(r.erreur), 1);
    if (r.refus) return (erreur(`REFUS  kit non remis : refus ${r.refus.garde} : ${r.refus.objet} — ${r.refus.regles.join(', ')} ; ligne écrite au registre des écarts`), 1);
    sortie(r.kit ? `kit remis : ${r.kit}, patch ${r.empreinte.slice(0, 12)}…, ${r.manifeste.confrontation.fichiers} fichier(s) confronté(s) ; à valider par le développeur : node kit.mjs valider --kit ${r.kit} --nom <nom>` : `étape écrite au registre des kits : ${r.ligne}`);
    return 0;
  } catch (x) {
    erreur(x.message);
    return 2;
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) process.exitCode = principal(process.argv.slice(2));
