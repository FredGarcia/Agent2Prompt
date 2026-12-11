#!/usr/bin/env node
// Garde de l'acceptable d'un arbre de skills de ticket (generateur-skill-ticket, D10, depuis 1.8.0 ;
// socle-acceptable 1.2.0, inclus dans le skill racine). Le skill racine en livre une copie, outils/acceptable.mjs, à
// côté de champ.mjs.
//
// L'arbre applique l'acceptable du projet : le bloc orchestrateur.acceptable/1 de la section 8 de son fichier
// d'invariants, qui épingle le noyau commun inclus et ajoute les entrées du projet. La lecture, la vérification et la
// confrontation sont celles du noyau commun, outils/noyau.mjs, copie identique de celui de l'orchestrateur C7E
// (3.11.1). La garde ajoute aux lieux du bloc ceux de l'arbre : ses skills installés, sources du système, et les
// agents de ses sous-agents, fiches. Elle dépose par champ.mjs, seul à écrire le champ :
//   verifier    chaque nœud, à son lancement : le noyau inclus, à la version et à l'empreinte épinglées, le bloc du
//               projet fermé et bien formé ; un écart arrête le nœud ;
//   confronter  un nœud ou un agent, avant l'action : une commande, une écriture, une intention nommée ou une leçon ;
//               un refus cite ses règles, celles du noyau en tête, et se dépose au champ, ancré au nœud ; l'action ne
//               s'exécute pas ;
//   repondre    le développeur, jamais l'IA : dérogation, sur des entrées du projet déclarées dérogeables seulement,
//               l'action passant une fois ; ou faux refus, l'action restant refusée ;
//   kit         la racine, à la clôture : le kit dev, les commits de l'arbre depuis leur base, ou le kit démo, les
//               données de démonstration des feuilles et leur nettoyage ; confronté, son manifeste
//               socle-acceptable.kit/1 et sa remise au champ ; refusé, son refus au champ, et aucun manifeste ;
//               depuis 1.9.0, le kit dev se lit sur la branche du ticket du dépôt de l'application que nomme
//               --depot, requis s'il y en a plusieurs, et s'écrit dans le dépôt de tickets, dev-<nnn>-<nom> ;
//   valider     le développeur : le kit, à l'empreinte de son patch ;
//   declarer    le développeur, après la validation : appliqué, échec, ou retour arrière. Un patch dont l'empreinte
//               n'est plus celle du manifeste n'est plus le kit validé : KIT_MODIFIE, et rien n'est déposé. Aucune IA
//               n'applique un kit.
//
// Usage :
//   node acceptable.mjs verifier <dossier>
//   node acceptable.mjs confronter <dossier> --noeud <référence> [--commande "<ligne>"]... [--ecriture <chemin>]...
//        [--intention <nom>]... [--lecon "<texte>"]...
//   node acceptable.mjs repondre <dossier> --vise <n> (--deroger | --faux-refus) --nom <nom> --motif "<motif>"
//   node acceptable.mjs kit <dossier> (--dev [--depot <nom>] | --demo) [--base <révision>]
//   node acceptable.mjs valider <dossier> --kit <manifeste> --nom <nom>
//   node acceptable.mjs declarer <dossier> --kit <manifeste> (--applique | --echec | --retour-arriere) --nom <nom>
// <dossier> : docs/demandes/<CLÉ>, depuis la racine du projet ; options communes : --rattachement <rattachement.json>,
// par défaut à côté de ce script, et --registre <registre-ecarts.md>, comme champ.mjs. Depuis 1.9.0, le projet est le
// dépôt de tickets de l'application (D12) : chaque commande en vérifie d'abord la garde, outils/depots.mjs, copie
// identique de celle de l'orchestrateur C7E, et un écart arrête le nœud ; la garde refuse aussi d'écrire dans un dépôt
// de l'application ce qui n'est pas le livrable, au lieu application-hors-livrable (D12.INV-1), et toute commande git
// remote (D12.INV-2), sans dérogation. Codes de sortie : 0 ; 1 pour un refus, un acceptable non conforme, une réponse
// refusée, un kit modifié ou une étape hors de son ordre ; 2 pour un usage incorrect. Node 20 ou plus récent, modules
// natifs uniquement, git pour un kit.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DEPOTS, GARDE, chargerModeles, chargerRattachement, contexteDe, deposer, lireChamp, reponseAuRefus } from './champ.mjs';
import { NETTOYAGE, SYSTEME } from './verifier-kits.mjs';

// Le noyau commun de l'acceptable (orchestrateur-c7e 3.11.1) : sa copie voisine dans le skill racine, sa source dans
// le dépôt.
const ICI = dirname(fileURLToPath(import.meta.url));
const NOYAU = await import(existsSync(join(ICI, 'noyau.mjs')) ? './noyau.mjs' : '../../orchestrateur-c7e/outils/noyau.mjs');
const { SOCLE, baseParDefaut, confronterActions, confronterPatch, ecartsDuManifeste, lireKit, manifesteDuKit, patchDepuis, regleDuDepot, sha256, verifier: verifierProjet } = NOYAU;
const { CHEMINS_DES_SYSTEMES, LIEU_HORS_LIVRABLE, depotDeLApplication, lieuxHorsLivrable, verifierDepotDeTickets } = DEPOTS;

/**
 * Entrées de la méthode propres au dépôt de tickets, depuis 1.9.0 (D12) : l'écriture, dans un dépôt de
 * l'application, de ce qui n'est pas le livrable (D12.INV-1), et toute commande git remote (D12.INV-2). Le noyau
 * commun ne les porte pas, ni le bloc du projet : la garde les ajoute au bloc vérifié, avec le lieu qu'elles
 * protègent, que dit docs/c7e/depots.json. Leurs règles, du dépôt, ne se dérogent pas (D10.INV-3).
 */
export const METHODE_DU_DEPOT_DE_TICKETS = {
  argumentsInterdits: [{ argument: 'remote', programme: 'git', regle: 'generateur-skill-ticket:D12.INV-2' }],
  ecrituresInterdites: [{ lieu: LIEU_HORS_LIVRABLE, regle: 'generateur-skill-ticket:D12.INV-1' }],
};

const JOUR = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
const ENVIRONNEMENTS = ['dev', 'demo'];
const LIBELLE = { dev: 'dev', demo: 'démo' };
const slug = (reference) => reference.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const projetDe = (dossier) => resolve(dossier, '..', '..', '..');
const kitsDe = (ctx) => `docs/demandes/${ctx.cle}/kits`;
const contexte = (rattachement) => contexteDe(chargerRattachement(rattachement), chargerModeles(rattachement));

/** Version du générateur qui a produit l'arbre : celle du manifeste du skill racine ; dans le dépôt, celle du générateur. */
export function versionDuSysteme(manifeste = join(ICI, '..', 'manifest.json')) {
  const m = JSON.parse(readFileSync(manifeste, 'utf8'));
  return m.ticket?.genere_par?.version ?? m.version;
}

/**
 * Lieux de l'arbre, relatifs au projet : ses skills installés, sources du système, un dossier par nœud ; les agents de
 * ses sous-agents, fiches, que nomment les manifestes des skills installés.
 */
export function lieuxDeLArbre(projet, ctx) {
  const skills = [...ctx.noeuds.keys()].map((ref) => `.gemini/skills/ticket-${slug(ref)}/`);
  const fiches = [];
  for (const s of skills) {
    const manifeste = join(projet, s, 'manifest.json');
    if (!existsSync(manifeste)) continue;
    let m;
    try {
      m = JSON.parse(readFileSync(manifeste, 'utf8'));
    } catch {
      continue;
    }
    for (const x of m.modules ?? []) if (/^agents\/[^/]+\.md$/.test(x.path ?? '')) fiches.push(`.gemini/agents/${x.path.slice('agents/'.length)}`);
  }
  return { 'sources-du-systeme': skills, fiches: [...new Set(fiches)] };
}

/**
 * Le bloc du projet, ses lieux complétés de ceux de l'arbre et, depuis 1.9.0, du lieu hors livrable de chaque dépôt
 * de l'application, ses entrées précédées de celles de la méthode du dépôt de tickets (D12).
 */
function blocDeLArbre(bloc, projet, ctx) {
  const lieux = { ...bloc.lieux };
  for (const [l, chemins] of Object.entries(lieuxDeLArbre(projet, ctx))) lieux[l] = [...new Set([...(lieux[l] ?? []), ...chemins])];
  lieux[LIEU_HORS_LIVRABLE] = lieuxHorsLivrable(projet);
  const entrees = { ...bloc.entrees };
  for (const [liste, ajout] of Object.entries(METHODE_DU_DEPOT_DE_TICKETS)) entrees[liste] = [...ajout, ...(bloc.entrees?.[liste] ?? [])];
  return { ...bloc, lieux, entrees };
}

/**
 * Vérifie l'acceptable de l'arbre : { ecarts, socle, bloc, lieux }, bloc et lieux complétés de ceux de l'arbre. Depuis
 * 1.9.0, la garde du dépôt de tickets d'abord (D12.INV-3), puis l'épinglage du noyau (D10.INV-1).
 */
export function verifier(dossier, { contexte: ctx = null, rattachement } = {}) {
  const c = ctx ?? contexte(rattachement);
  const projet = projetDe(dossier);
  const g = verifierDepotDeTickets(projet);
  if (g.ecarts.length > 0) return { ecarts: g.ecarts.map((e) => `dépôt de tickets : ${e}`), socle: null, bloc: null, lieux: 0 };
  const v = verifierProjet({ projet });
  if (v.ecarts.length > 0) return { ...v, lieux: 0 };
  const arbre = lieuxDeLArbre(projet, c);
  return { ecarts: [], socle: v.socle, bloc: blocDeLArbre(v.bloc, projet, c), lieux: arbre['sources-du-systeme'].length + arbre.fiches.length };
}

const depot = (dossier, partiel, { ctx, registre, date }) => deposer(dossier, partiel, { contexte: ctx, ...(registre ? { registre } : {}), ...(date ? { date } : {}) });

/**
 * Confronte les actions d'un nœud et dépose chaque refus au champ. Renvoie { ecarts, resultats, deposes } : ecarts non
 * vide si l'acceptable n'est pas conforme, et rien n'est confronté.
 */
export function confronter(dossier, { noeud, actions, contexte: ctx = null, rattachement, registre, date } = {}) {
  const c = ctx ?? contexte(rattachement);
  if (!c.noeuds.has(noeud)) throw new Error(`nœud ${noeud} hors de l'arbre ${c.cle}`);
  const v = verifier(dossier, { contexte: c });
  if (v.ecarts.length > 0) return { ecarts: v.ecarts, resultats: [], deposes: [] };
  const resultats = confronterActions({ projet: projetDe(dossier), socle: v.socle, bloc: v.bloc, actions });
  const deposes = [];
  for (const refus of resultats.filter(Boolean)) {
    const r = depot(dossier, { type: 'refus', noeud, auteur: GARDE, ancre: { type: 'noeud', ref: noeud }, garde: refus.garde, objet: refus.objet, regles: refus.regles }, { ctx: c, registre, date });
    if (r.erreurs.length > 0) throw new Error(`refus non déposé au champ : ${r.erreurs.join(' ; ')}`);
    deposes.push(...r.deposes);
  }
  return { ecarts: [], resultats, deposes };
}

/**
 * La réponse du développeur au refus n° `vise` du champ : `deroger` ou `faux-refus`, avec son nom et son motif. Une
 * dérogation n'est admise que si chaque règle citée n'appartient qu'à des entrées du projet déclarées dérogeables :
 * sinon NON_DEROGEABLE, et rien n'est déposé. Renvoie { erreur } ou { depose }.
 */
export function repondre(dossier, { vise, decision, nom, motif, contexte: ctx = null, rattachement, registre, date } = {}) {
  if (!['deroger', 'faux-refus'].includes(decision)) throw new Error('décision : deroger ou faux-refus');
  if (typeof nom !== 'string' || nom.trim() === '' || typeof motif !== 'string' || motif.trim() === '') throw new Error('nom et motif requis');
  const c = ctx ?? contexte(rattachement);
  const { enregistrements } = lireChamp(dossier);
  const refus = enregistrements[vise - 1];
  if (!Number.isInteger(vise) || refus?.type !== 'refus') return { erreur: `l'enregistrement n° ${vise} du champ n'est pas un refus` };
  if (reponseAuRefus(enregistrements, vise)) return { erreur: `le refus n° ${vise} a déjà sa réponse` };
  if (decision === 'deroger') {
    const v = verifier(dossier, { contexte: c });
    if (v.ecarts.length > 0) return { erreur: `acceptable non conforme : ${v.ecarts[0]}` };
    const duProjet = Object.values(v.bloc.entrees).flat();
    const derogeable = (r) => {
      const entrees = duProjet.filter((x) => x.regle === r);
      return entrees.length > 0 && entrees.every((x) => x.derogeable === true);
    };
    if (refus.regles.some(regleDuDepot) || !refus.regles.every(derogeable)) {
      return { erreur: `NON_DEROGEABLE : le refus n° ${vise} cite ${refus.regles.join(', ')} ; seules des entrées du projet déclarées dérogeables se dérogent, aucune règle du noyau ni de la méthode ; le faux refus reste possible` };
    }
  }
  const r = depot(dossier, { type: 'retour', nature: decision === 'deroger' ? 'derogation' : 'faux-refus', noeud: refus.noeud, auteur: GARDE, vise, par: nom, contenu: motif }, { ctx: c, registre, date });
  if (r.erreurs.length > 0) return { erreur: r.erreurs.join(' ; ') };
  return { depose: r.deposes[0] };
}

/** Patch « nouveau fichier » d'un fichier du projet, tel que git l'écrit hors de tout dépôt. */
function patchDeNouveauFichier(projet, rel) {
  try {
    execFileSync('git', ['-c', 'core.quotepath=false', '-c', 'core.autocrlf=false', 'diff', '--no-index', '--binary', '--no-color', '--no-ext-diff', '--', '/dev/null', rel], { cwd: projet, encoding: 'buffer', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
    throw new Error(`patch vide pour ${rel}`);
  } catch (x) {
    // git diff --no-index sort en code 1 quand les fichiers diffèrent : le patch est sur sa sortie standard.
    if (x.status === 1 && x.stdout?.length > 0) return x.stdout;
    throw x;
  }
}

/** Les données de démonstration du recensement démo, et leur nettoyage, en un patch de données. */
function patchDeDemo(dossier, ctx) {
  const projet = projetDe(dossier);
  const recensement = join(dossier, 'kits', 'demo.json');
  if (!existsSync(recensement)) throw new Error(`recensement démo absent : ${kitsDe(ctx)}/demo.json ; il précède le kit démo`);
  const donnees = JSON.parse(readFileSync(recensement, 'utf8')).donnees ?? [];
  if (!Array.isArray(donnees) || donnees.length === 0) return { erreur: 'rien à remettre : aucune donnée de démonstration au recensement démo' };
  const nettoyage = `docs/demandes/${ctx.cle}/${NETTOYAGE}`;
  if (!existsSync(join(projet, nettoyage))) return { erreur: `kit démo incomplet : ${donnees.join(', ')} sans ${donnees.length > 1 ? 'leur' : 'son'} nettoyage, ${nettoyage} ; sans lui, pas de retour arrière` };
  const fichiers = [...donnees, nettoyage];
  for (const f of fichiers) if (!existsSync(join(projet, f))) return { erreur: `kit démo incomplet : ${f} absent` };
  return { fichiers, patch: Buffer.concat(fichiers.map((f) => patchDeNouveauFichier(projet, f))) };
}

/**
 * Le kit dev ou démo de l'arbre, produit par la racine. Renvoie { erreur }, { refus } (déposé au champ, aucun
 * manifeste) ou { kit, manifeste, empreinte } (sa remise déposée au champ). Depuis 1.9.0, le kit dev se lit sur la
 * branche du ticket du dépôt de l'application que nomme `depot`, requis s'il y en a plusieurs, ses chemins ceux de ce
 * dépôt ; il s'écrit dans le dépôt de tickets, dev-<nnn>-<nom> quand l'application a plusieurs dépôts (D12.INV-4).
 */
export function produire(dossier, { environnement, depot: nomDuDepot = null, base = null, contexte: ctx = null, rattachement, registre, date, version = versionDuSysteme() } = {}) {
  if (!ENVIRONNEMENTS.includes(environnement)) throw new Error('environnement : dev ou demo');
  const c = ctx ?? contexte(rattachement);
  const projet = projetDe(dossier);
  const v = verifier(dossier, { contexte: c });
  if (v.ecarts.length > 0) return { erreur: `acceptable non conforme : ${v.ecarts[0]}` };
  let patch;
  let fichiers;
  let racine = projet;
  let suffixe = '';
  if (environnement === 'dev') {
    const { application } = verifierDepotDeTickets(projet);
    const choisi = depotDeLApplication(application, nomDuDepot);
    if (choisi.erreur) return { erreur: choisi.erreur };
    racine = choisi.depot.racine;
    if (application.length > 1) suffixe = `-${choisi.depot.nom}`;
    const depuis = base ?? baseParDefaut(racine);
    ({ patch, fichiers } = patchDepuis(racine, depuis, CHEMINS_DES_SYSTEMES));
    if (fichiers.length === 0) return { erreur: `rien à remettre : aucun changement du ticket dans le dépôt de l'application « ${choisi.depot.nom} » depuis ${depuis.slice(0, 12)}` };
  } else {
    if (nomDuDepot !== null) return { erreur: 'le kit démo ne se lit dans aucun dépôt de l\'application : ses données et leur nettoyage sont dans le dépôt de tickets ; --depot pour le kit dev seulement' };
    const d = patchDeDemo(dossier, c);
    if (d.erreur) return d;
    ({ patch, fichiers } = d);
  }
  // Les chemins du patch sont ceux du dépôt qu'il vise : les lieux s'y résolvent, application-hors-livrable compris.
  const refus = confronterPatch({ projet: racine, socle: v.socle, bloc: v.bloc, fichiers, patch });
  if (refus) {
    const r = depot(dossier, { type: 'refus', noeud: c.cle, auteur: GARDE, ancre: { type: 'noeud', ref: c.cle }, garde: refus.garde, objet: refus.objet, regles: refus.regles }, { ctx: c, registre, date });
    if (r.erreurs.length > 0) throw new Error(`refus non déposé au champ : ${r.erreurs.join(' ; ')}`);
    return { refus };
  }
  const kits = join(projet, kitsDe(c));
  mkdirSync(kits, { recursive: true });
  const rang = readdirSync(kits).filter((f) => new RegExp(`^${environnement}-\\d{3}(?:-[a-z][a-z0-9-]*)?\\.json$`).test(f)).length + 1;
  const nom = `${environnement}-${String(rang).padStart(3, '0')}${suffixe}`;
  const empreinte = sha256(patch);
  const manifeste = manifesteDuKit({ systeme: SYSTEME, version, environnement, patch: `${nom}.patch`, empreinte, socle: v.socle, fichiers: fichiers.length });
  writeFileSync(join(kits, `${nom}.patch`), patch);
  writeFileSync(join(kits, `${nom}.json`), `${JSON.stringify(manifeste, null, 2)}\n`);
  const kit = `${kitsDe(c)}/${nom}.json`;
  const r = depot(dossier, { type: 'kit', noeud: c.cle, auteur: GARDE, etape: 'remis', environnement, manifeste: kit, empreinte }, { ctx: c, registre, date });
  if (r.erreurs.length > 0) throw new Error(`remise non déposée au champ : ${r.erreurs.join(' ; ')}`);
  return { kit, manifeste, empreinte };
}

/** Écarts d'un manifeste de kit de l'arbre au schéma fermé socle-acceptable.kit/1. */
export const ecartsDuManifesteDeLArbre = (m) => ecartsDuManifeste(m, { systeme: SYSTEME, environnements: ENVIRONNEMENTS, environnement: 'environnement : dev ou demo, les kits de l\'arbre' });

/** Dépose une étape humaine d'un kit, après le contrôle de son empreinte ; champ.mjs contrôle l'ordre des étapes. */
function etapeHumaine(dossier, { kit, etape, nom, contexte: ctx = null, rattachement, registre, date }) {
  if (typeof nom !== 'string' || nom.trim() === '') throw new Error('nom requis : qui valide ou déclare');
  if (date !== undefined && !JOUR.test(date)) throw new Error(`date « ${date} » : AAAA-MM-JJTHH:MM:SSZ`);
  const c = ctx ?? contexte(rattachement);
  const { rel, m, actuelle } = lireKit(projetDe(dossier), kit, ecartsDuManifesteDeLArbre);
  if (actuelle !== m.patch.empreinte) return { erreur: `KIT_MODIFIE : le patch de ${rel} n'est plus celui du manifeste ; ce n'est plus le kit ${etape === 'validé' ? 'remis' : 'validé'}, et rien n'est déposé` };
  const r = depot(dossier, { type: 'kit', noeud: c.cle, auteur: GARDE, etape, environnement: m.environnement, manifeste: rel, empreinte: m.patch.empreinte, par: nom }, { ctx: c, registre, date });
  if (r.erreurs.length > 0) return { erreur: r.erreurs.map((e) => e.replace(/^n° \d+ : /, '')).join(' ; ') };
  return { depose: r.deposes[0] };
}

/** Le développeur valide le kit, à l'empreinte de son patch. */
export const valider = (dossier, options) => etapeHumaine(dossier, { ...options, etape: 'validé' });

/** Le développeur déclare l'application, l'échec, retour arrière de la fabrication compris, ou le retour arrière. */
export function declarer(dossier, { resultat, ...options }) {
  const ETAPE = { applique: 'appliqué', echec: 'échec', 'retour-arriere': 'retour arrière' };
  if (!Object.hasOwn(ETAPE, resultat)) throw new Error('résultat : applique, echec ou retour-arriere');
  return etapeHumaine(dossier, { ...options, etape: ETAPE[resultat] });
}

// ---- Ligne de commande ----

const USAGE = [
  'Usage :',
  '  node acceptable.mjs verifier <dossier>',
  '  node acceptable.mjs confronter <dossier> --noeud <référence> [--commande "<ligne>"]... [--ecriture <chemin>]... [--intention <nom>]... [--lecon "<texte>"]...',
  '  node acceptable.mjs repondre <dossier> --vise <n> (--deroger | --faux-refus) --nom <nom> --motif "<motif>"',
  '  node acceptable.mjs kit <dossier> (--dev [--depot <nom>] | --demo) [--base <révision>]',
  '  node acceptable.mjs valider <dossier> --kit <manifeste> --nom <nom>',
  '  node acceptable.mjs declarer <dossier> --kit <manifeste> (--applique | --echec | --retour-arriere) --nom <nom>',
  'Options communes : --rattachement <rattachement.json>, --registre <registre-ecarts.md>',
].join('\n');

const SORTES = { '--commande': 'commande', '--ecriture': 'ecriture', '--intention': 'intention', '--lecon': 'lecon' };
const DRAPEAUX = { '--deroger': ['decision', 'deroger'], '--faux-refus': ['decision', 'faux-refus'], '--dev': ['environnement', 'dev'], '--demo': ['environnement', 'demo'], '--applique': ['resultat', 'applique'], '--echec': ['resultat', 'echec'], '--retour-arriere': ['resultat', 'retour-arriere'] };
const VALEURS = ['--noeud', '--vise', '--nom', '--motif', '--depot', '--base', '--kit', '--rattachement', '--registre'];

/** Ligne de commande. Renvoie le code de sortie ; écrit par `sortie` et `erreur`. */
export function principal(argv, sortie = console.log, erreur = console.error) {
  const [commande, dossier, ...reste] = argv;
  const o = { actions: [] };
  for (let k = 0; k < reste.length; k++) {
    const a = reste[k];
    const valeur = reste[k + 1];
    if (Object.hasOwn(DRAPEAUX, a)) o[DRAPEAUX[a][0]] = DRAPEAUX[a][1];
    else if (valeur === undefined) return (erreur(USAGE), 2);
    else if (VALEURS.includes(a)) o[a.slice(2)] = reste[++k];
    else if (Object.hasOwn(SORTES, a)) o.actions.push({ sorte: SORTES[a], valeur: reste[++k] });
    else return (erreur(USAGE), 2);
  }
  if (!dossier || dossier.startsWith('--')) return (erreur(USAGE), 2);
  const commun = { ...(o.rattachement ? { rattachement: resolve(o.rattachement) } : {}), ...(o.registre ? { registre: resolve(o.registre) } : {}) };
  try {
    const ctx = contexte(commun.rattachement);
    const options = { contexte: ctx, ...(commun.registre ? { registre: commun.registre } : {}) };
    if (commande === 'verifier') {
      const v = verifier(dossier, { contexte: ctx });
      if (v.ecarts.length > 0) {
        for (const e of v.ecarts) erreur(`acceptable non conforme : ${e}`);
        return 1;
      }
      // Les entrées du projet seules : celles de la méthode du dépôt de tickets citent une règle du dépôt.
      const n = Object.values(v.bloc.entrees).flat().filter((x) => !regleDuDepot(x.regle)).length;
      sortie(`acceptable de l'arbre ${ctx.cle} conforme : ${SOCLE} ${v.socle.version}, noyau ${v.socle.empreinte.slice(0, 12)}…, ${n} entrée${n > 1 ? 's' : ''} du projet, ${v.lieux} lieu${v.lieux > 1 ? 'x' : ''} de l'arbre`);
      return 0;
    }
    if (commande === 'confronter' && o.noeud && o.actions.length > 0) {
      const r = confronter(dossier, { ...options, noeud: o.noeud, actions: o.actions });
      if (r.ecarts.length > 0) {
        for (const e of r.ecarts) erreur(`acceptable non conforme : ${e}`);
        return 1;
      }
      let k = 0;
      r.resultats.forEach((x, i) => {
        const a = o.actions[i];
        if (x === null) sortie(`acceptable : ${a.sorte} ${a.valeur}`);
        else erreur(`REFUS  ${a.sorte} ${a.valeur} : refus ${x.garde} : ${x.objet} — ${x.regles.join(', ')} ; enregistrement n° ${r.deposes[k++].n} déposé au champ`);
      });
      return r.resultats.some(Boolean) ? 1 : 0;
    }
    if (commande === 'repondre' && /^\d+$/.test(o.vise ?? '') && o.decision && o.nom && o.motif) {
      const r = repondre(dossier, { ...options, vise: Number(o.vise), decision: o.decision, nom: o.nom, motif: o.motif });
      if (r.erreur) return (erreur(r.erreur), 1);
      sortie(`réponse déposée au champ, n° ${r.depose.n} : ${r.depose.nature === 'derogation' ? 'dérogation validée' : 'faux refus déclaré'} par ${r.depose.par}`);
      return 0;
    }
    if (commande === 'kit' && o.environnement) {
      const r = produire(dossier, { ...options, environnement: o.environnement, depot: o.depot ?? null, base: o.base ?? null });
      if (r.erreur) return (erreur(r.erreur), 1);
      if (r.refus) return (erreur(`REFUS  kit ${LIBELLE[o.environnement]} non remis : refus ${r.refus.garde} : ${r.refus.objet} — ${r.refus.regles.join(', ')} ; refus déposé au champ`), 1);
      sortie(`kit ${LIBELLE[o.environnement]} remis : ${r.kit}, patch ${r.empreinte.slice(0, 12)}…, ${r.manifeste.confrontation.fichiers} fichier(s) confronté(s) ; à valider par le développeur : node acceptable.mjs valider ${dossier} --kit ${r.kit} --nom <nom>`);
      return 0;
    }
    if ((commande === 'valider' && o.kit && o.nom) || (commande === 'declarer' && o.kit && o.nom && o.resultat)) {
      const r = commande === 'valider' ? valider(dossier, { ...options, kit: o.kit, nom: o.nom }) : declarer(dossier, { ...options, kit: o.kit, nom: o.nom, resultat: o.resultat });
      if (r.erreur) return (erreur(r.erreur), 1);
      sortie(`étape déposée au champ, n° ${r.depose.n} : kit ${LIBELLE[r.depose.environnement]} ${r.depose.etape} par ${r.depose.par}`);
      return 0;
    }
  } catch (x) {
    erreur(x.message);
    return 2;
  }
  erreur(USAGE);
  return 2;
}

const estPrincipal = process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase();
if (estPrincipal) process.exitCode = principal(process.argv.slice(2));
