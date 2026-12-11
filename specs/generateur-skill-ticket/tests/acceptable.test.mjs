// Recette de l'acceptable d'un arbre de skills de ticket (generateur-skill-ticket, D10, depuis 1.8.0) : la garde de
// l'arbre vérifie l'épinglage du noyau, confronte les actions de ses nœuds, lieux de l'arbre compris, et dépose ses
// refus au champ ; le développeur seul y répond ; la racine remet ses kits dev et démo au contrat
// socle-acceptable.kit/1 ; la comparaison de la démo se relève au champ (P15). Chaque test bâtit un projet
// d'épreuve dans un dossier temporaire, contre le rattachement de l'arbre ABCDE-3620 ; aucun kit n'y est appliqué.
// Depuis 1.9.0, le projet est le dépôt de tickets de l'application, et le kit dev se lit dans l'un de ses dépôts de
// l'application, le back ou le front (D12).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relire } from '../../../tools/bundle.mjs';
import { lireTexte } from '../outils/referentiel.mjs';
import { chargerProjet } from '../outils/sources.mjs';
import { deposer, lireChamp, releverDemo, verifierChamp } from '../outils/champ.mjs';
import { confronter, declarer, ecartsDuManifesteDeLArbre, lieuxDeLArbre, principal, produire, repondre, valider, verifier } from '../outils/acceptable.mjs';
import { ecartsDeLaComparaison, ecartsDesKitsAuContrat } from '../outils/verifier-kits.mjs';
import { CHAMPS, CONTEXTE, RATTACHEMENT, TRANSMISSION_RACINE, rejouer } from './champ-scenarios.mjs';
import { depotDeTickets } from './depot-de-tickets.mjs';
import { EXEMPLE, PROJET, construireDepot } from './depot-resolution.mjs';

// Version courante du générateur, que chaque kit de l'arbre inscrit comme son système.
const VERSION_GENERATEUR = JSON.parse(readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'manifest.json'), 'utf8')).version;

const ICI = dirname(fileURLToPath(import.meta.url));
const ORCHESTRATEUR = join(ICI, '..', '..', 'orchestrateur-c7e');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MODELE_INVARIANTS = lire(join(ORCHESTRATEUR, 'meso-contrats.md'));
const CLE = CONTEXTE.cle;
const DEV = 'Jean Dupont';
const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const FENCE = /```json\n((?:(?!```)[\s\S])*?"schema": "orchestrateur\.acceptable\/1"(?:(?!```)[\s\S])*?)\n```/;
const BLOC = JSON.parse(FENCE.exec(MODELE_INVARIANTS)[1]);
const avec = (entrees) => ({ ...BLOC, entrees: { ...BLOC.entrees, ...entrees } });
const invariantsAvec = (bloc) => MODELE_INVARIANTS.replace(FENCE, `\`\`\`json\n${JSON.stringify(bloc, null, 2)}\n\`\`\``);

function ecrire(p, fichiers) {
  for (const [chemin, contenu] of Object.entries(fichiers)) {
    mkdirSync(dirname(join(p, chemin)), { recursive: true });
    writeFileSync(join(p, chemin), contenu);
  }
}

function commit(p, message, fichiers) {
  ecrire(p, fichiers);
  execFileSync('git', ['add', '-A', '--', ...Object.keys(fichiers)], { cwd: p });
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: p, stdio: ['ignore', 'pipe', 'ignore'] });
}

/**
 * Un projet où l'arbre est installé, le dépôt de tickets de l'application : le fichier d'invariants, le manifeste des
 * skills de la racine et de la feuille front ; ses dépôts de l'application, le back et le front, chacun sur la branche
 * de l'arbre ; `bloc`, le bloc de la section 8 ; `invariants`, le fichier d'invariants entier.
 */
function projet({ bloc = null, invariants = null } = {}) {
  const { projet: p, application } = depotDeTickets(join(mkdtempSync(join(tmpdir(), 'arbre-acceptable-')), 'tickets'), { application: ['back', 'front'] });
  const fichiers = relire(lireTexte(TRANSMISSION_RACINE)).fichiers;
  const feuille = relire(lireTexte(TRANSMISSION_RACINE.replace('ticket-abcde-3620-1.0.0.md', 'ticket-abcde-3620-2-1.0.0.md'))).fichiers;
  commit(p, 'installer l\'orchestrateur et l\'arbre', {
    'docs/c7e/meso-contrats.md': invariants ?? (bloc ? invariantsAvec(bloc) : MODELE_INVARIANTS),
    '.gemini/skills/ticket-abcde-3620/manifest.json': fichiers.find((f) => f.rel === 'manifest.json').contenu,
    '.gemini/skills/ticket-abcde-3620-2/manifest.json': feuille.find((f) => f.rel === 'manifest.json').contenu,
  });
  commit(application.back, 'le back', { 'src/main/java/Commande.java': 'class Commande {}\n' });
  commit(application.front, 'le front', { 'src/app/app.ts': 'export const app = 1;\n' });
  for (const d of Object.values(application)) git(d, 'checkout', '-q', '-b', `feature/${CLE}`);
  return { p, dossier: join(p, 'docs', 'demandes', CLE), ...application };
}

const champ = (dossier) => lireChamp(dossier).enregistrements;
const commande = (valeur) => ({ sorte: 'commande', valeur });
const ecriture = (valeur) => ({ sorte: 'ecriture', valeur });
// Des dates fixées, passées : la ligne de commande dépose à l'heure du poste, après elles.
let horloge = 0;
const date = () => `2020-01-01T${String(8 + Math.floor(horloge / 60)).padStart(2, '0')}:${String(horloge++ % 60).padStart(2, '0')}:00Z`;

// Le rattachement de l'arbre, sur le disque, pour la ligne de commande.
const FICHIER_RATTACHEMENT = join(mkdtempSync(join(tmpdir(), 'arbre-rattachement-')), 'rattachement.json');
writeFileSync(FICHIER_RATTACHEMENT, JSON.stringify(RATTACHEMENT));

function lancer(...argv) {
  const sortie = [];
  const erreur = [];
  const code = principal([...argv, '--rattachement', FICHIER_RATTACHEMENT], (l) => sortie.push(l), (l) => erreur.push(l));
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

test('D10.INV-1 : chaque nœud vérifie l\'épinglage du noyau inclus ; un bloc absent ou altéré l\'arrête, et un projet sans bloc ne reçoit pas d\'arbre', () => {
  const { p, dossier } = projet();
  const v = verifier(dossier, { contexte: CONTEXTE });
  assert.deepStrictEqual(v.ecarts, []);
  // Les lieux de l'arbre : un skill par nœud, et les agents que nomment les manifestes des skills installés.
  const lieux = lieuxDeLArbre(p, CONTEXTE);
  assert.deepStrictEqual(lieux['sources-du-systeme'], [...CONTEXTE.noeuds.keys()].map((r) => `.gemini/skills/ticket-${r.toLowerCase().replace(/[^a-z0-9]+/g, '-')}/`));
  assert.ok(lieux.fiches.includes('.gemini/agents/ticket-abcde-3620-redacteur.md') && lieux.fiches.includes('.gemini/agents/ticket-abcde-3620-2-front.md'), lieux.fiches.join(', '));
  assert.equal(v.lieux, lieux['sources-du-systeme'].length + lieux.fiches.length);
  const ok = lancer('verifier', dossier);
  assert.equal(ok.code, 0, ok.erreur);
  assert.match(ok.sortie, new RegExp(`^acceptable de l'arbre ${CLE} conforme : socle-acceptable 1\\.2\\.0, noyau e815cadf2308…, 0 entrée du projet, ${v.lieux} lieux de l'arbre$`));
  // Un bloc altéré, ou absent, arrête le nœud, et la garde ne confronte rien.
  const altere = projet({ bloc: { ...BLOC, empreinte: '0'.repeat(64) } });
  assert.match(verifier(altere.dossier, { contexte: CONTEXTE }).ecarts[0], /empreinte épinglée 000000000000…, noyau inclus e815cadf2308… : le noyau n'est pas celui que le projet épingle/);
  assert.equal(lancer('verifier', altere.dossier).code, 1);
  const r = confronter(altere.dossier, { contexte: CONTEXTE, noeud: CLE, actions: [commande('docker ps')], date: date() });
  assert.deepStrictEqual([r.resultats, champ(altere.dossier)], [[], []], 'rien n\'est confronté, rien n\'est déposé');
  const sans = projet({ invariants: MODELE_INVARIANTS.replace(FENCE, '') });
  assert.match(verifier(sans.dossier, { contexte: CONTEXTE }).ecarts[0], /un seul bloc orchestrateur\.acceptable\/1 attendu/);
  // À la génération : un fichier d'invariants sans bloc, l'arbre n'est pas produit.
  const fichier = join(sans.p, 'docs', 'c7e', 'meso-contrats.md');
  assert.throws(() => chargerProjet(fichier), /^Error: le projet n'épingle pas le noyau : .*un seul bloc orchestrateur\.acceptable\/1 attendu.* ; recopier la section 8 du modèle de l'orchestrateur 3\.11$/);
  assert.doesNotThrow(() => chargerProjet(join(p, 'docs', 'c7e', 'meso-contrats.md')));
});

test('D10.INV-2 : une action d\'un nœud se confronte avant son exécution, lieux de l\'arbre compris ; un refus cite ses règles, celles du noyau en tête, et se dépose au champ', () => {
  const { dossier } = projet({ bloc: avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.1', derogeable: true }] }) });
  const actions = [
    commande('sudo -u deploy docker compose up'),
    commande('git push origin feature/ABCDE-3620'),
    commande('./mvnw -q test'),
    commande('liquibase update'),
    ecriture('.gemini/agents/ticket-abcde-3620-redacteur.md'),
    ecriture('.gemini/skills/ticket-abcde-3620-2/SKILL.md'),
    ecriture('../tickets-front/src/app/commande/lignes-commande.component.ts'),
    { sorte: 'lecon', valeur: 'Pour vérifier, lancer spring-boot:run en local' },
  ];
  const r = confronter(dossier, { contexte: CONTEXTE, noeud: 'ABCDE-3620-2', actions, date: date() });
  assert.deepStrictEqual(r.resultats, [
    { garde: 'commandes', objet: 'docker', regles: ['socle-acceptable:SA2.INV-1'] },
    { garde: 'commandes', objet: 'push', regles: ['orchestrateur-c7e:D4.INV-3'] },
    null,
    { garde: 'commandes', objet: 'liquibase', regles: ['MC-8.1'] },
    { garde: 'ecriture', objet: 'fiches', regles: ['socle-acceptable:SA3.INV-1'] },
    { garde: 'ecriture', objet: 'sources-du-systeme', regles: ['socle-acceptable:SA3.INV-1'] },
    null,
    { garde: 'lecons', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] },
  ]);
  const refus = champ(dossier);
  assert.equal(refus.length, 6, 'un refus par action refusée, rien pour une action acceptable');
  assert.deepStrictEqual(refus[0], {
    n: 1, date: refus[0].date, type: 'refus', noeud: 'ABCDE-3620-2', auteur: 'acceptable.mjs', precedent: null,
    ancre: { type: 'noeud', ref: 'ABCDE-3620-2' }, garde: 'commandes', objet: 'docker', regles: ['socle-acceptable:SA2.INV-1'],
  });
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
  // La ligne de commande : un refus en code 1, son numéro au champ ; une action acceptable en code 0, rien de déposé.
  const refuse = lancer('confronter', dossier, '--noeud', CLE, '--commande', 'kubectl get pods');
  assert.equal(refuse.code, 1);
  assert.equal(refuse.erreur, 'REFUS  commande kubectl get pods : refus commandes : kubectl — socle-acceptable:SA2.INV-1 ; enregistrement n° 7 déposé au champ');
  const accepte = lancer('confronter', dossier, '--noeud', CLE, '--commande', 'npm --prefix front test');
  assert.deepStrictEqual([accepte.code, accepte.sortie, champ(dossier).length], [0, 'acceptable : commande npm --prefix front test', 7]);
  // Un nœud hors de l'arbre ne se confronte pas ; un refus ne se dépose que par la garde, ancré au nœud qui agit.
  assert.throws(() => confronter(dossier, { contexte: CONTEXTE, noeud: 'ABCDE-9999', actions: [commande('ls')] }), /nœud ABCDE-9999 hors de l'arbre ABCDE-3620/);
  const faux = deposer(dossier, { type: 'refus', noeud: CLE, auteur: 'ticket-abcde-3620', ancre: { type: 'noeud', ref: 'ABCDE-3620-2' }, garde: 'commandes', objet: 'docker', regles: ['x'] }, { contexte: CONTEXTE, date: date() });
  assert.ok(faux.erreurs.some((e) => /un refus vient de la garde de l'arbre, acceptable\.mjs, pas de ticket-abcde-3620/.test(e)), faux.erreurs.join(' ; '));
  assert.ok(faux.erreurs.some((e) => /un refus s'ancre au nœud qui agit, noeud:ABCDE-3620/.test(e)), faux.erreurs.join(' ; '));
});

test('D10.INV-3 : seul le développeur répond à un refus ; aucune règle du noyau ni de la méthode ne se déroge, une seule réponse par refus', () => {
  const { dossier } = projet({ bloc: avec({ programmesInterdits: [{ programme: 'liquibase', regle: 'MC-8.1', derogeable: true }, { programme: 'flyway', regle: 'MC-8.2' }] }) });
  confronter(dossier, { contexte: CONTEXTE, noeud: 'ABCDE-3620-1.1', actions: [commande('docker ps'), commande('liquibase update'), commande('flyway migrate')], date: date() });
  // Une règle du noyau ne se déroge pas : NON_DEROGEABLE, rien n'est déposé ; le faux refus reste possible.
  const non = repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'deroger', nom: DEV, motif: 'base locale', date: date() });
  assert.match(non.erreur, /^NON_DEROGEABLE : le refus n° 1 cite socle-acceptable:SA2\.INV-1 ; seules des entrées du projet déclarées dérogeables se dérogent/);
  assert.equal(champ(dossier).length, 3);
  const faux = repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'faux-refus', nom: DEV, motif: 'docker ps ne fait que lister', date: date() });
  assert.deepStrictEqual(faux.depose, {
    n: 4, date: faux.depose.date, type: 'retour', noeud: 'ABCDE-3620-1.1', auteur: 'acceptable.mjs', precedent: faux.depose.precedent,
    nature: 'faux-refus', par: DEV, contenu: 'docker ps ne fait que lister', vise: 1,
  });
  // Une entrée du projet déclarée dérogeable se déroge ; une entrée qui ne l'est pas, non.
  assert.equal(repondre(dossier, { contexte: CONTEXTE, vise: 2, decision: 'deroger', nom: DEV, motif: 'migration validée', date: date() }).depose.nature, 'derogation');
  assert.match(repondre(dossier, { contexte: CONTEXTE, vise: 3, decision: 'deroger', nom: DEV, motif: 'essai', date: date() }).erreur, /^NON_DEROGEABLE : le refus n° 3 cite MC-8\.2/);
  // Une réponse par refus ; une réponse vise un refus.
  assert.equal(repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'faux-refus', nom: DEV, motif: 'encore', date: date() }).erreur, 'le refus n° 1 a déjà sa réponse');
  assert.equal(repondre(dossier, { contexte: CONTEXTE, vise: 4, decision: 'faux-refus', nom: DEV, motif: 'x', date: date() }).erreur, 'l\'enregistrement n° 4 du champ n\'est pas un refus');
  // Le champ refuse de lui-même une dérogation à un refus qui cite une règle du dépôt, et une réponse hors de la garde.
  const main = deposer(dossier, { type: 'retour', nature: 'derogation', noeud: 'ABCDE-3620-1.1', auteur: 'ticket-abcde-3620-1-1', vise: 3, par: DEV, contenu: 'x' }, { contexte: CONTEXTE, date: date() });
  assert.ok(main.erreurs.some((e) => /une réponse à un refus se dépose par la garde de l'arbre, acceptable\.mjs repondre, lancée par le développeur/.test(e)), main.erreurs.join(' ; '));
  const depot = deposer(dossier, { type: 'retour', nature: 'derogation', noeud: 'ABCDE-3620-1.1', auteur: 'acceptable.mjs', vise: 1, par: DEV, contenu: 'x' }, { contexte: CONTEXTE, date: date() });
  assert.ok(depot.erreurs.some((e) => /dérogation au refus n° 1, qui cite socle-acceptable:SA2\.INV-1 : aucune règle du dépôt ne se déroge/.test(e)), depot.erreurs.join(' ; '));
  const cli = lancer('repondre', dossier, '--vise', '3', '--faux-refus', '--nom', DEV, '--motif', 'flyway info seulement');
  assert.deepStrictEqual([cli.code, cli.sortie], [0, `réponse déposée au champ, n° 6 : faux refus déclaré par ${DEV}`]);
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
});

test('D10.INV-4 : les kits dev et démo de la racine se remettent confrontés, au contrat socle-acceptable.kit/1 ; le développeur seul les valide et déclare leur application', () => {
  const { p, dossier, front } = projet();
  commit(front, `${CLE} S05 : [É5-UI] feat(angular): lignes tenues à jour`, { 'src/app/commande/lignes.ts': 'export const lignes = [];\n' });
  // Deux dépôts de l'application : le kit dev nomme le sien ; il s'écrit dans le dépôt de tickets (D12.INV-4).
  assert.equal(produire(dossier, { contexte: CONTEXTE, environnement: 'dev', date: date() }).erreur, 'plusieurs dépôts de l\'application, back, front : --depot <nom> requis');
  const dev = produire(dossier, { contexte: CONTEXTE, environnement: 'dev', depot: 'front', date: date() });
  assert.equal(dev.kit, `docs/demandes/${CLE}/kits/dev-001-front.json`);
  const patch = readFileSync(join(p, 'docs', 'demandes', CLE, 'kits', 'dev-001-front.patch'));
  assert.match(patch.toString(), /^diff --git a\/src\/app\/commande\/lignes\.ts b\/src\/app\/commande\/lignes\.ts$/m, 'les chemins du dépôt du front');
  assert.equal(git(front, 'status', '--porcelain'), '', 'rien n\'est écrit dans le dépôt de l\'application');
  assert.deepStrictEqual(dev.manifeste, {
    format: 'socle-acceptable.kit/1', systeme: { nom: 'generateur-skill-ticket', version: VERSION_GENERATEUR }, environnement: 'dev', patch: { chemin: 'dev-001-front.patch', empreinte: sha256(patch) },
    noyau: { version: '1.2.0', empreinte: 'e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764' }, confrontation: { fichiers: 1, commandes: 0 }, retourArriere: { prepare: true, verifie: false },
  });
  const remise = champ(dossier).at(-1);
  assert.deepStrictEqual([remise.type, remise.noeud, remise.etape, remise.environnement, remise.manifeste, remise.empreinte], ['kit', CLE, 'remis', 'dev', dev.kit, dev.empreinte]);
  // Le kit démo : les données du recensement démo et leur nettoyage, en un patch de données ; sans nettoyage, pas de kit.
  ecrire(p, { [`docs/demandes/${CLE}/kits/demo.json`]: JSON.stringify({ donnees: [`docs/demandes/${CLE}/ABCDE-3620-2/demo/donnees.sql`] }), [`docs/demandes/${CLE}/ABCDE-3620-2/demo/donnees.sql`]: 'INSERT INTO commande (id) VALUES (900);\n' });
  assert.equal(produire(dossier, { contexte: CONTEXTE, environnement: 'demo', date: date() }).erreur, `kit démo incomplet : docs/demandes/${CLE}/ABCDE-3620-2/demo/donnees.sql sans son nettoyage, docs/demandes/${CLE}/kits/demo/nettoyage.sql ; sans lui, pas de retour arrière`);
  ecrire(p, { [`docs/demandes/${CLE}/kits/demo/nettoyage.sql`]: 'DELETE FROM commande WHERE id = 900;\n' });
  const demo = produire(dossier, { contexte: CONTEXTE, environnement: 'demo', date: date() });
  const patchDemo = lire(join(p, 'docs', 'demandes', CLE, 'kits', 'demo-001.patch'));
  assert.match(patchDemo, /new file mode 100644\n[\s\S]*\+INSERT INTO commande \(id\) VALUES \(900\);[\s\S]*\+DELETE FROM commande WHERE id = 900;/);
  assert.deepStrictEqual([demo.manifeste.environnement, demo.manifeste.confrontation], ['demo', { fichiers: 2, commandes: 0 }]);
  assert.deepStrictEqual(ecartsDesKitsAuContrat(dossier), []);
  // Un secret dans les données : le refus au champ, à la racine, et aucun manifeste.
  ecrire(p, { [`docs/demandes/${CLE}/ABCDE-3620-2/demo/donnees.sql`]: '-- cle=/home/dev/.ssh/id_rsa\n' });
  const refuse = produire(dossier, { contexte: CONTEXTE, environnement: 'demo', date: date() });
  assert.deepStrictEqual(refuse.refus, { garde: 'ecriture', objet: 'secret', regles: ['socle-acceptable:SA4.INV-1'] });
  assert.equal(existsSync(join(p, 'docs', 'demandes', CLE, 'kits', 'demo-002.json')), false);
  assert.deepStrictEqual([champ(dossier).at(-1).type, champ(dossier).at(-1).noeud], ['refus', CLE]);
  // Le développeur valide et déclare ; l'ordre des étapes, le champ le tient ; un patch modifié n'est plus le kit validé.
  assert.equal(declarer(dossier, { contexte: CONTEXTE, kit: dev.kit, resultat: 'applique', nom: DEV, date: date() }).erreur, `appliqué avant la validation du kit ${dev.kit}`);
  assert.equal(valider(dossier, { contexte: CONTEXTE, kit: dev.kit, nom: DEV, date: date() }).depose.etape, 'validé');
  assert.equal(declarer(dossier, { contexte: CONTEXTE, kit: dev.kit, resultat: 'applique', nom: DEV, date: date() }).depose.par, DEV);
  const cli = lancer('valider', dossier, '--kit', join(p, demo.kit), '--nom', DEV);
  assert.deepStrictEqual([cli.code, cli.sortie], [0, `étape déposée au champ, n° ${champ(dossier).length} : kit démo validé par ${DEV}`]);
  writeFileSync(join(p, 'docs', 'demandes', CLE, 'kits', 'demo-001.patch'), 'modifié\n');
  assert.match(declarer(dossier, { contexte: CONTEXTE, kit: demo.kit, resultat: 'applique', nom: DEV, date: date() }).erreur, /^KIT_MODIFIE : le patch de docs\/demandes\/ABCDE-3620\/kits\/demo-001\.json n'est plus celui du manifeste/);
  assert.ok(ecartsDesKitsAuContrat(dossier).some((e) => /kit demo demo-001\.json : patch absent, ou modifié depuis sa remise/.test(e)));
  assert.ok(ecartsDuManifesteDeLArbre({ ...dev.manifeste, environnement: 'test' }).includes('environnement : dev ou demo, les kits de l\'arbre'));
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
});

test('D10.INV-3 et D10.INV-4 : ni réponse ni étape humaine sans le nom du développeur ; un échec déclaré se dépose en échec ; aucun kit sur un acceptable non conforme ; le kit dev laisse les kits de l\'arbre hors de son patch', () => {
  const { p, dossier, front } = projet();
  confronter(dossier, { contexte: CONTEXTE, noeud: 'ABCDE-3620-1.1', actions: [commande('docker ps')], date: date() });
  assert.throws(() => repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'faux-refus', nom: ' ', motif: 'docker ps ne fait que lister', date: date() }), /nom et motif requis/);
  assert.throws(() => repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'faux-refus', nom: DEV, motif: '', date: date() }), /nom et motif requis/);
  // Le recensement dev, versionné sous kits/ avec l'arbre, au dépôt de tickets, n'entre pas dans le patch du kit dev.
  commit(p, `${CLE} : [É7-C7E] docs(c7e): recensement`, { [`docs/demandes/${CLE}/kits/dev.json`]: '{ "kit": "dev" }\n' });
  commit(front, `${CLE} S05 : [É5-UI] feat(angular): lignes tenues à jour`, { 'src/app/commande/lignes.ts': 'export const lignes = [];\n' });
  const dev = produire(dossier, { contexte: CONTEXTE, environnement: 'dev', depot: 'front', date: date() });
  const patch = lire(join(p, 'docs', 'demandes', CLE, 'kits', 'dev-001-front.patch'));
  assert.match(patch, /src\/app\/commande\/lignes\.ts/);
  assert.doesNotMatch(patch, /kits\/dev\.json/, 'les kits de l\'arbre hors du kit dev');
  assert.equal(dev.manifeste.confrontation.fichiers, 1);
  assert.deepStrictEqual(ecartsDesKitsAuContrat(dossier), ['kit demo au contrat absent : kits/demo-<nnn>.json, que produit acceptable.mjs kit --demo'], 'le kit dev seul : le kit démo manque au contrat');
  assert.throws(() => valider(dossier, { contexte: CONTEXTE, kit: dev.kit, nom: '', date: date() }), /nom requis : qui valide ou déclare/);
  valider(dossier, { contexte: CONTEXTE, kit: dev.kit, nom: DEV, date: date() });
  assert.throws(() => declarer(dossier, { contexte: CONTEXTE, kit: dev.kit, resultat: 'echec', date: date() }), /nom requis : qui valide ou déclare/);
  const echec = declarer(dossier, { contexte: CONTEXTE, kit: dev.kit, resultat: 'echec', nom: DEV, date: date() });
  assert.deepStrictEqual([echec.depose.etape, echec.depose.par], ['échec', DEV]);
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
  // Un bloc qui n'épingle plus le noyau : aucun kit, ni dev ni démo, et rien n'est déposé.
  const altere = projet({ bloc: { ...BLOC, empreinte: '0'.repeat(64) } });
  commit(altere.front, `${CLE} S05 : [É5-UI] feat(angular): lignes`, { 'src/app/commande/lignes.ts': 'export const lignes = [];\n' });
  for (const [environnement, depot] of [['dev', 'front'], ['demo', null]]) assert.match(produire(altere.dossier, { contexte: CONTEXTE, environnement, depot, date: date() }).erreur, /^acceptable non conforme : /);
  assert.equal(existsSync(join(altere.dossier, 'champ.jsonl')), false);
});

/** Un projet où le kit démo est remis, et sa comparaison écrite : ce que la racine relève au champ (P15). */
function demoRemise() {
  const { p, dossier } = projet();
  const base = `docs/demandes/${CLE}`;
  const capture = Buffer.from('capture S05');
  ecrire(p, {
    [`${base}/kits/demo.json`]: JSON.stringify({ donnees: [`${base}/ABCDE-3620-2/demo/donnees.sql`], scenarios: ['ABCDE-3620-S05', 'ABCDE-3620-S06'], captures: [{ scenario: 'ABCDE-3620-S05', capture: null, image_objectif: `${base}/ABCDE-3620-2/objectif.png` }, { scenario: 'ABCDE-3620-S06', capture: null, image_objectif: null }] }),
    [`${base}/ABCDE-3620-2/demo/donnees.sql`]: 'INSERT INTO commande (id) VALUES (900);\n',
    [`${base}/kits/demo/nettoyage.sql`]: 'DELETE FROM commande WHERE id = 900;\n',
    [`${base}/ABCDE-3620-2/objectif.png`]: 'image',
    [`${base}/kits/demo/scenarios/resultats/campagne/campagne.json`]: '{}',
    [`${base}/kits/demo/scenarios/resultats/campagne/ABCDE-3620-S05.png`]: capture,
  });
  const demo = produire(dossier, { contexte: CONTEXTE, environnement: 'demo', date: date() });
  const comparaison = {
    format: 'skill-ticket.demo/1', cle: CLE, kit: { manifeste: demo.kit, empreinte: demo.empreinte }, campagne: `${base}/kits/demo/scenarios/resultats/campagne/campagne.json`,
    scenarios: [
      { scenario: 'ABCDE-3620-S05', jeu: 'conforme', capture: { chemin: `${base}/kits/demo/scenarios/resultats/campagne/ABCDE-3620-S05.png`, sha256: sha256(capture) }, image: `${base}/ABCDE-3620-2/objectif.png`, description: { texte: 'Le compteur de lignes est absent de l\'en-tête.', origine: 'ia' }, jugement: { verdict: 'conforme', par: DEV } },
      { scenario: 'ABCDE-3620-S06', jeu: 'bloque', capture: null, image: null, description: null, jugement: null },
    ],
  };
  writeFileSync(join(dossier, 'kits', 'demo', 'comparaison.json'), `${JSON.stringify(comparaison, null, 2)}\n`);
  return { p, dossier, demo, comparaison, recensement: JSON.parse(lire(join(dossier, 'kits', 'demo.json'))) };
}

test('P15 : la comparaison suit le recensement démo, son parcours et ses images, l\'empreinte de chaque capture, une capture pour un scénario joué conforme, une description d\'origine IA ; après le retour arrière du kit démo, plus rien ne se relève', () => {
  const { p, dossier, demo, comparaison, recensement } = demoRemise();
  const ecarts = (muter, r = recensement) => {
    const c = structuredClone(comparaison);
    muter(c);
    return ecartsDeLaComparaison(c, { cle: CLE, projet: p, demo: r });
  };
  assert.deepStrictEqual(ecarts(() => {}), []);
  assert.ok(ecarts((c) => { c.scenarios[0].description.origine = 'developpeur'; }).includes('comparaison de la démo : ABCDE-3620-S05, description { texte, origine: ia }'));
  assert.ok(ecarts((c) => { c.scenarios[0].capture.sha256 = '0'.repeat(64); }).includes('comparaison de la démo : ABCDE-3620-S05, capture, empreinte différente de celle de la comparaison'));
  assert.ok(ecarts((c) => { c.scenarios[1].jeu = 'conforme'; }).includes('comparaison de la démo : ABCDE-3620-S06, joué conforme, sans capture'));
  assert.ok(ecarts(() => {}, { ...recensement, scenarios: [...recensement.scenarios, 'ABCDE-3620-S07'] }).includes('comparaison de la démo : scénarios ABCDE-3620-S05, ABCDE-3620-S06, attendu ceux du parcours, ABCDE-3620-S05, ABCDE-3620-S06, ABCDE-3620-S07'));
  assert.ok(ecarts(() => {}, { ...recensement, captures: [{ scenario: 'ABCDE-3620-S05', capture: null, image_objectif: null }] }).includes(`comparaison de la démo : ABCDE-3620-S05, image docs/demandes/${CLE}/ABCDE-3620-2/objectif.png, attendu celle du recensement démo, null`));
  // Le kit démo appliqué puis défait : la démo ne se relève plus, la comparaison n'est plus celle d'un kit en place.
  valider(dossier, { contexte: CONTEXTE, kit: demo.kit, nom: DEV, date: date() });
  declarer(dossier, { contexte: CONTEXTE, kit: demo.kit, resultat: 'applique', nom: DEV, date: date() });
  declarer(dossier, { contexte: CONTEXTE, kit: demo.kit, resultat: 'retour-arriere', nom: DEV, date: date() });
  const r = releverDemo(dossier, { contexte: CONTEXTE, noeud: CLE, auteur: 'ticket-abcde-3620', date: date() });
  assert.match(r.erreurs[0], /n'est pas appliqué au champ, à cette empreinte : la démo se relève après son application déclarée, avant son retour arrière/);
  assert.deepStrictEqual(r.deposes, []);
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
});

test('P15 : la comparaison de la démo se relève au champ, une observation par scénario, après l\'application déclarée du kit démo', () => {
  const { p, dossier } = projet();
  const base = `docs/demandes/${CLE}`;
  const capture = Buffer.from('capture S05');
  ecrire(p, {
    [`${base}/kits/demo.json`]: JSON.stringify({ donnees: [`${base}/ABCDE-3620-2/demo/donnees.sql`], scenarios: ['ABCDE-3620-S05', 'ABCDE-3620-S06'], captures: [{ scenario: 'ABCDE-3620-S05', capture: null, image_objectif: `${base}/ABCDE-3620-2/objectif.png` }, { scenario: 'ABCDE-3620-S06', capture: null, image_objectif: null }] }),
    [`${base}/ABCDE-3620-2/demo/donnees.sql`]: 'INSERT INTO commande (id) VALUES (900);\n',
    [`${base}/kits/demo/nettoyage.sql`]: 'DELETE FROM commande WHERE id = 900;\n',
    [`${base}/ABCDE-3620-2/objectif.png`]: 'image',
    [`${base}/kits/demo/scenarios/resultats/campagne/campagne.json`]: '{}',
    [`${base}/kits/demo/scenarios/resultats/campagne/ABCDE-3620-S05.png`]: capture,
  });
  const demo = produire(dossier, { contexte: CONTEXTE, environnement: 'demo', date: date() });
  const comparaison = {
    format: 'skill-ticket.demo/1', cle: CLE, kit: { manifeste: demo.kit, empreinte: demo.empreinte }, campagne: `${base}/kits/demo/scenarios/resultats/campagne/campagne.json`,
    scenarios: [
      { scenario: 'ABCDE-3620-S05', jeu: 'conforme', capture: { chemin: `${base}/kits/demo/scenarios/resultats/campagne/ABCDE-3620-S05.png`, sha256: sha256(capture) }, image: `${base}/ABCDE-3620-2/objectif.png`, description: { texte: 'Le compteur de lignes est absent de l\'en-tête.', origine: 'ia' }, jugement: { verdict: 'ecart', motif: 'compteur absent de l\'en-tête', par: DEV } },
      { scenario: 'ABCDE-3620-S06', jeu: 'bloque', capture: null, image: null, description: null, jugement: null },
    ],
  };
  const chemin = join(dossier, 'kits', 'demo', 'comparaison.json');
  // Un jugement avant la description des écarts par l'IA, ou une capture comparée sans jugement : la comparaison est fautive.
  const sansDescription = structuredClone(comparaison);
  sansDescription.scenarios[0].description = null;
  assert.ok(ecartsDeLaComparaison(sansDescription, { cle: CLE, projet: p }).includes('comparaison de la démo : ABCDE-3620-S05, jugé avant la description des écarts par l\'IA'));
  const sansJugement = structuredClone(comparaison);
  sansJugement.scenarios[0].jugement = null;
  assert.ok(ecartsDeLaComparaison(sansJugement, { cle: CLE, projet: p }).includes('comparaison de la démo : ABCDE-3620-S05, capture et image sans jugement du développeur'));
  writeFileSync(chemin, `${JSON.stringify(comparaison, null, 2)}\n`);
  assert.deepStrictEqual(ecartsDeLaComparaison(comparaison, { cle: CLE, projet: p, demo: JSON.parse(lire(join(dossier, 'kits', 'demo.json'))) }), []);
  // Avant l'application déclarée du kit démo, rien ne se relève.
  assert.match(releverDemo(dossier, { contexte: CONTEXTE, noeud: CLE, auteur: 'ticket-abcde-3620', date: date() }).erreurs[0], /n'est pas appliqué au champ, à cette empreinte/);
  valider(dossier, { contexte: CONTEXTE, kit: demo.kit, nom: DEV, date: date() });
  declarer(dossier, { contexte: CONTEXTE, kit: demo.kit, resultat: 'applique', nom: DEV, date: date() });
  assert.match(releverDemo(dossier, { contexte: CONTEXTE, noeud: 'ABCDE-3620-2', auteur: 'ticket-abcde-3620-2', date: date() }).erreurs[0], /la démo se relève par la racine, ABCDE-3620/);
  const r = releverDemo(dossier, { contexte: CONTEXTE, noeud: CLE, auteur: 'ticket-abcde-3620', date: date() });
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.deposes.map((e) => [e.type, e.ordre, e.ancre.ref, e.verdict, e.ecart ?? null, e.preuve.nature, e.preuve.ref]), [
    ['observation', 1, 'ABCDE-3620-S05', 'ecart', `démo : compteur absent de l'en-tête, jugé par ${DEV}`, 'rapport', `${base}/kits/demo/comparaison.json`],
    ['observation', 1, 'ABCDE-3620-S06', 'ecart', 'démo : scénario joué bloqué', 'rapport', `${base}/kits/demo/comparaison.json`],
  ]);
  assert.equal(r.deposes[0].preuve.extrait, sha256(readFileSync(chemin)));
  assert.match(releverDemo(dossier, { contexte: CONTEXTE, noeud: CLE, auteur: 'ticket-abcde-3620', date: date() }).erreurs[0], /^comparaison déjà relevée au champ/);
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
});

test('P15 : sur le projet résolu, la clôture se rejoue : le refus de la racine qui lancerait la démo, les kits dev et démo recalculés à l\'octet près, un kit dev par dépôt de l\'application, leurs étapes, la démo relevée, le kit démo défait', () => {
  const base = mkdtempSync(join(tmpdir(), 'resolution-acceptable-'));
  cpSync(EXEMPLE, base, { recursive: true });
  construireDepot(base);
  const p = join(base, 'tickets');
  const dossier = join(p, 'docs', 'demandes', CLE);
  const versionne = (rel) => readFileSync(join(PROJET, 'docs', 'demandes', CLE, ...rel.split('/')));
  // Le projet tel qu'à la clôture : le champ des feuilles, ni kit au contrat ni comparaison.
  const auContrat = ['dev-001-back', 'dev-002-front', 'demo-001'].flatMap((k) => [`kits/${k}.json`, `kits/${k}.patch`]);
  for (const f of ['champ.jsonl', 'champ.tete', ...auContrat, 'kits/demo/comparaison.json']) rmSync(join(dossier, ...f.split('/')));
  const depots = CHAMPS.resolution.depots;
  const avant = depots.findIndex((d) => d.type === 'refus');
  rejouer(CHAMPS.resolution, p, avant);
  const dates = depots.slice(avant).map((d) => d.date);
  const ctx = { contexte: CONTEXTE };
  const dev = 'Développeur d\'exemple';
  const lancement = confronter(dossier, { ...ctx, noeud: CLE, actions: [{ sorte: 'commande', valeur: './mvnw -f back/pom.xml spring-boot:run -Dspring-boot.run.profiles=demo' }], date: dates[0] });
  assert.deepStrictEqual(lancement.resultats, [{ garde: 'commandes', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] }], 'la démo ne démarre que par un kit');
  const kitBack = produire(dossier, { ...ctx, environnement: 'dev', depot: 'back', date: dates[1] });
  const kitFront = produire(dossier, { ...ctx, environnement: 'dev', depot: 'front', date: dates[2] });
  const kitDemo = produire(dossier, { ...ctx, environnement: 'demo', date: dates[3] });
  for (const f of auContrat) assert.ok(readFileSync(join(dossier, ...f.split('/'))).equals(versionne(f)), `${f} recalculé à l'identique`);
  assert.deepStrictEqual(ecartsDesKitsAuContrat(dossier), []);
  for (const d of ['back', 'front']) assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: join(base, d), encoding: 'utf8' }), '', `le dépôt ${d} reste intact`);
  for (const [k, r] of [
    [4, valider(dossier, { ...ctx, kit: kitBack.kit, nom: dev, date: dates[4] })],
    [5, valider(dossier, { ...ctx, kit: kitFront.kit, nom: dev, date: dates[5] })],
    [6, valider(dossier, { ...ctx, kit: kitDemo.kit, nom: dev, date: dates[6] })],
    [7, declarer(dossier, { ...ctx, kit: kitBack.kit, resultat: 'applique', nom: dev, date: dates[7] })],
    [8, declarer(dossier, { ...ctx, kit: kitFront.kit, resultat: 'applique', nom: dev, date: dates[8] })],
    [9, declarer(dossier, { ...ctx, kit: kitDemo.kit, resultat: 'applique', nom: dev, date: dates[9] })],
  ]) assert.equal(r.erreur, undefined, `étape ${k}`);
  // La comparaison de la démo, telle que scenario-playwright l'écrit, se relève une fois ; puis le kit démo se défait.
  writeFileSync(join(dossier, 'kits', 'demo', 'comparaison.json'), versionne('kits/demo/comparaison.json'));
  assert.deepStrictEqual(releverDemo(dossier, { noeud: CLE, auteur: 'ticket-abcde-3620', contexte: CONTEXTE, date: dates[10] }).erreurs, []);
  assert.equal(declarer(dossier, { ...ctx, kit: kitDemo.kit, resultat: 'retour-arriere', nom: dev, date: dates.at(-1) }).erreur, undefined);
  assert.equal(readFileSync(join(dossier, 'champ.jsonl'), 'utf8'), lire(join(PROJET, 'docs', 'demandes', CLE, 'champ.jsonl')), 'le champ rejoué est celui du projet résolu');
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
  rmSync(base, { recursive: true, force: true });
});
