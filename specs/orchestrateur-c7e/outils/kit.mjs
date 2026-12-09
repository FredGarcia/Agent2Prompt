#!/usr/bin/env node
// Kit dev de l'orchestrateur C7E (orchestrateur-c7e, D13.INV-4, depuis 3.11.0 ; socle-acceptable 1.2.0, section 11).
//
// Ce qui ne se fait que dans un kit, déployer, administrer, écrire en base, démarrer l'application, atteint
// l'environnement dev par un kit que la fabrication de l'hôte applique et sait défaire ; cet outil ne la change pas.
// Depuis 3.12.0, il travaille dans le dépôt de tickets (D14) : le patch se lit sur la branche du ticket d'un dépôt de
// l'application, que docs/c7e/depots.json nomme, et le kit s'écrit dans le dépôt de tickets ; rien n'est écrit dans
// le dépôt de l'application.
//   kit       l'IA : le patch des commits du ticket depuis sa base, dans le dépôt de l'application, confronté au
//             noyau, à la méthode et au projet (fichiers écrits, noms et contenu aux motifs de secrets ; il ne porte
//             aucune commande) ; refusé, sa ligne au registre des écarts, et aucun manifeste ; sinon son manifeste
//             socle-acceptable.kit/1 et la remise au registre des kits ; avec plusieurs dépôts de l'application, un
//             kit par dépôt, dev-<nnn>-<nom> ;
//   valider   le développeur, jamais l'IA : le kit, à l'empreinte de son patch ;
//   declarer  le développeur, après la validation : appliqué, échec (retour arrière de la fabrication compris), ou
//             retour arrière. Un patch dont l'empreinte n'est plus celle du manifeste n'est plus le kit validé :
//             KIT_MODIFIE, et rien n'est écrit. Aucune IA n'applique un kit.
//
// Usage :
//   node <skill>/outils/kit.mjs kit [--projet <dossier>] --ticket <clé> [--depot <nom>] [--base <révision>]
//   node <skill>/outils/kit.mjs valider [--projet <dossier>] --kit <manifeste> --nom <nom>
//   node <skill>/outils/kit.mjs declarer [--projet <dossier>] --kit <manifeste> (--applique | --echec | --retour-arriere) --nom <nom>
// <dossier> : le dépôt de tickets, par défaut le dossier courant ; <nom> : le dépôt de l'application, requis s'il y
// en a plusieurs ; <révision> : la base, dans le dépôt de l'application. Codes de sortie : 0 ; 1 pour un refus,
// un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect. Node 20 ou plus récent, modules natifs.
// Le patch, sa confrontation, le manifeste et l'ordre des étapes sont ceux du noyau commun, outils/noyau.mjs (depuis
// 3.11.1) ; cet outil écrit le dossier des kits, le registre des kits et, pour un refus, le registre des écarts.

import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ajouterAuRegistre, aujourdhui, ligneDeRefus } from './acceptable.mjs';
import { CHEMINS_DES_SYSTEMES, avecLeDepotDeTickets, depotDeLApplication, verifierDepotDeTickets } from './depots.mjs';
import { baseParDefaut, cellule, confronterPatch, ecartDOrdre, ecartsDuManifeste as ecartsDuManifesteDuNoyau, lireKit, manifesteDuKit, patchDepuis, sha256, verifier } from './noyau.mjs';
import { KITS, SYSTEME, lignesDesKits, versionDuSysteme } from './observation.mjs';

export { FORMAT_MANIFESTE, baseParDefaut } from './noyau.mjs';
const JOUR = /^\d{4}-\d{2}-\d{2}$/;
const ENTETE = ['# Registre des kits', '', 'Une ligne par étape d\'un kit dev de l\'orchestrateur, écrite par `outils/kit.mjs` (D13.INV-4) ; elle ne se modifie pas.', '', '| Date | Ticket | Kit | Empreinte | Étape | Par |', '|---|---|---|---|---|---|', ''].join('\n');

/** Dossier des kits d'un ticket, relatif au projet. */
export const dossierDesKits = (ticket) => `docs/demandes/${ticket}/kits`;

/** Patch et fichiers écrits des commits du ticket depuis sa base, hors de docs/c7e/ et du dossier des kits. */
export const patchDuTicket = (projet, ticket, base) => patchDepuis(projet, base, ['docs/c7e', dossierDesKits(ticket)]);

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

/** Garde du dépôt de tickets (D14.INV-3) : null, ou l'erreur qui arrête l'outil sans rien écrire. */
function garde(projet) {
  const g = verifierDepotDeTickets(projet);
  return g.ecarts.length > 0 ? `${g.ecarts.join(' ; ')} : rien n'est écrit` : null;
}

/**
 * Le kit dev d'un ticket. Renvoie { erreur }, { refus } (sa ligne écrite au registre des écarts, aucun manifeste)
 * ou { kit, manifeste, empreinte } (la remise écrite au registre des kits). `depot` : le dépôt de l'application où se
 * lit la branche du ticket, requis s'il y en a plusieurs.
 */
export function produire({ projet = '.', ticket, depot = null, base = null, date = aujourdhui(), version = versionDuSysteme() }) {
  if (typeof ticket !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(ticket)) throw new Error('ticket requis : la clé du ticket');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const arret = garde(projet);
  if (arret) return { erreur: arret };
  const { application } = verifierDepotDeTickets(projet);
  const choisi = depotDeLApplication(application, depot);
  if (choisi.erreur) return { erreur: choisi.erreur };
  const app = choisi.depot.racine;
  const v = verifier({ projet });
  if (v.ecarts.length > 0) return { erreur: `acceptable non conforme : ${v.ecarts[0]}` };
  const depuis = base ?? baseParDefaut(app);
  const { patch, fichiers } = patchDepuis(app, depuis, CHEMINS_DES_SYSTEMES);
  if (fichiers.length === 0) return { erreur: `rien à remettre : aucun changement du ticket depuis ${depuis.slice(0, 12)}` };
  // Les chemins du patch sont ceux du dépôt de l'application ; s'y ajoutent ce qu'il ne reçoit jamais (D14.INV-1).
  const bloc = avecLeDepotDeTickets(v.bloc, projet);
  const refus = confronterPatch({ projet: app, socle: v.socle, bloc, fichiers, patch });
  if (refus) {
    ajouterAuRegistre(projet, [ligneDeRefus({ date, ticket, refus })]);
    return { refus };
  }
  const dossier = dossierDesKits(ticket);
  mkdirSync(join(projet, dossier), { recursive: true });
  const rang = readdirSync(join(projet, dossier)).filter((f) => /^dev-\d{3}(?:-[a-z][a-z0-9-]*)?\.json$/.test(f)).length + 1;
  const nom = `dev-${String(rang).padStart(3, '0')}${application.length > 1 ? `-${choisi.depot.nom}` : ''}`;
  const empreinte = sha256(patch);
  const manifeste = manifesteDuKit({ systeme: SYSTEME, version, environnement: 'dev', patch: `${nom}.patch`, empreinte, socle: v.socle, fichiers: fichiers.length });
  writeFileSync(join(projet, dossier, `${nom}.patch`), patch);
  writeFileSync(join(projet, dossier, `${nom}.json`), `${JSON.stringify(manifeste, null, 2)}\n`);
  const kit = `${dossier}/${nom}.json`;
  ajouterUneEtape(projet, `| ${date} | ${cellule(ticket)} | ${kit} | ${empreinte} | remis | orchestrateur |`);
  return { kit, manifeste, empreinte };
}

/** Écarts d'un manifeste au schéma fermé socle-acceptable.kit/1 (socle de l'acceptable, section 11.2) : un kit dev de l'orchestrateur. */
export const ecartsDuManifeste = (m) => ecartsDuManifesteDuNoyau(m, { systeme: SYSTEME, environnements: ['dev'], environnement: 'environnement : dev, le seul kit de l\'orchestrateur' });

/** Ajoute une étape humaine, après le contrôle de l'empreinte et de l'ordre des étapes du kit. */
function etapeHumaine({ projet, kit, etape, nom, date }) {
  if (typeof nom !== 'string' || nom.trim() === '') throw new Error('nom requis : qui valide ou déclare');
  if (!JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJ`);
  const arret = garde(projet);
  if (arret) return { erreur: arret };
  const { rel, m, actuelle } = lireKit(projet, kit, ecartsDuManifeste);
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
  '  node kit.mjs kit [--projet <dossier>] --ticket <clé> [--depot <nom>] [--base <révision>]',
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
    else if (['--projet', '--ticket', '--depot', '--base', '--kit', '--nom'].includes(a) && reste[k + 1] !== undefined) o[a.slice(2)] = reste[++k];
    else return (erreur(USAGE), 2);
  }
  const projet = o.projet ?? '.';
  try {
    let r = null;
    if (commande === 'kit' && o.ticket) r = produire({ projet, ticket: o.ticket, depot: o.depot ?? null, base: o.base ?? null });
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
