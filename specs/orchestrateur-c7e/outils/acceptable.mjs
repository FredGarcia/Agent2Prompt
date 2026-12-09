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
// <dossier> : le dépôt de tickets, par défaut le dossier courant ; depuis 3.12.0, chaque commande vérifie d'abord sa
// garde (D14.INV-3), et un écart arrête la session. Une écriture dans un dépôt de l'application, hors du livrable du
// ticket, se refuse (D14.INV-1). Codes de sortie : 0 ; 1 pour un refus, un acceptable non conforme ou une réponse
// refusée ; 2 pour un usage incorrect. Node 20 ou plus récent, modules
// natifs uniquement. La lecture, la vérification et la confrontation sont celles du noyau commun, outils/noyau.mjs
// (depuis 3.11.1) ; cet outil écrit le registre des écarts.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { avecLeDepotDeTickets, verifierDepotDeTickets } from './depots.mjs';
import { INVARIANTS, SOCLE, cellule, confronterActions, regleDuDepot, verifier } from './noyau.mjs';
import { ECARTS, estRefus, lignesDesEcarts, reponseA } from './observation.mjs';

export {
  INVARIANTS, LIEUX_DU_NOYAU, LISTES, METHODE, SCHEMA_NOYAU, SCHEMA_PROJET, SOCLE, cheminDuSocle, commandesDe, commandesLancees, confronterActions, ecartsDuBloc,
  entreesEnVigueur, jsonCanonique, lireBloc, lireSocle, programmeEtArguments, verifier,
} from './noyau.mjs';

const JOUR = /^\d{4}-\d{2}-\d{2}$/;

// ---- Registre des écarts ----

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
 * Vérifie la session : la garde du dépôt de tickets (D14.INV-3), puis l'acceptable du projet (D13.INV-1). Renvoie
 * { ecarts, socle, bloc } ; le bloc porte, en plus des lieux et des entrées du projet, ceux de la méthode du dépôt de
 * tickets : ce qu'un dépôt de l'application ne reçoit jamais, application-hors-livrable (D14.INV-1), et git remote
 * (D14.INV-2).
 */
export function verifierLaSession({ projet = '.', invariants = INVARIANTS } = {}) {
  const g = verifierDepotDeTickets(projet);
  if (g.ecarts.length > 0) return { ecarts: g.ecarts, socle: null, bloc: null };
  const v = verifier({ projet, invariants });
  if (v.ecarts.length > 0) return v;
  return { ...v, bloc: avecLeDepotDeTickets(v.bloc, projet) };
}

/**
 * Confronte et inscrit : vérifie d'abord la session ; chaque refus écrit sa ligne au registre des écarts.
 * Renvoie { ecarts, resultats } : ecarts non vide si la session n'est pas conforme, et rien n'est confronté.
 */
export function confronter({ projet = '.', ticket, actions, date = aujourdhui(), invariants = INVARIANTS }) {
  const v = verifierLaSession({ projet, invariants });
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
  const g = verifierDepotDeTickets(projet);
  if (g.ecarts.length > 0) return { erreur: `${g.ecarts.join(' ; ')} : rien n'est écrit` };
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
      const v = verifierLaSession({ projet });
      if (v.ecarts.length > 0) {
        for (const e of v.ecarts) erreur(`acceptable non conforme : ${e}`);
        return 1;
      }
      // Les entrées du projet seules : celles de la méthode du dépôt de tickets citent une règle du dépôt.
      const n = Object.values(v.bloc.entrees).flat().filter((x) => !regleDuDepot(x.regle)).length;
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
