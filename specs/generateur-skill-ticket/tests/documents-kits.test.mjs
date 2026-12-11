// Recette du lot 4 : les documents de la clé Jira passent le script d'agent-tdd-jira et le contrôle du
// rattachement de l'arbre (critère P8) ; les kits dev, test et démo sont complets et vérifiables, et la
// remise suit le format fermé agent2test.remise/1 (P9). Les contrôles se font avec les copies que livre le
// skill racine, sur le projet d'exemple résolu, puis sur des altérations de ce projet ; l'historique Git du
// kit dev se reconstruit à l'identique dans un dépôt temporaire. En 1.1.0, les scénarios déclarés par
// l'arbre et les lignes « Tâche » et « Scénario » des commits ; en 1.1.1, les étiquettes de leurs couches.
// Depuis 1.9.0, le projet résolu porte trois dépôts : le dépôt de tickets, le back et le front ; chaque commit
// du livrable nomme son dépôt, et la remise est une agent2test.remise/2 (D12.INV-4).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relire } from '../../../tools/bundle.mjs';
import { lireTexte } from '../outils/referentiel.mjs';
import { controlerDocuments, extraireScenarios, principal as verifierDocuments } from '../outils/verifier-documents.mjs';
import { controlerKits, motifNonJouable, versionDeLArbre } from '../outils/verifier-kits.mjs';
import { COMMITS_DU_TICKET, EXEMPLE, HISTORIQUE, PROJET, TICKETS, construireDepot } from './depot-resolution.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', 'exemples', 'ABCDE-3620-skills', 'transmissions', 'ticket-abcde-3620-1.0.0.md');
const CLE = 'ABCDE-3620';
const DOSSIER = ['docs', 'demandes', CLE];

const temporaire = (prefixe) => mkdtempSync(join(tmpdir(), prefixe));
const attendreEcart = (ecarts, motif) => assert.ok(ecarts.some((e) => motif.test(e)), `écart attendu ${motif} ; reçus :\n${ecarts.join('\n') || '(aucun)'}`);

// Les outils du skill racine, tels que sa transmission les livre, avec son manifeste, qui dit la version du générateur
// qui l'a produit, et le socle de l'acceptable que lit le noyau commun (depuis 1.8.0).
const BOITE = (() => {
  const dossier = temporaire('boite-');
  for (const f of relire(lireTexte(RACINE)).fichiers.filter((x) => x.rel.startsWith('outils/') || x.rel.startsWith('socle-acceptable/') || x.rel === 'manifest.json')) {
    mkdirSync(join(dossier, dirname(f.rel)), { recursive: true });
    writeFileSync(join(dossier, ...f.rel.split('/')), f.contenu);
  }
  return join(dossier, 'outils');
})();
const RATTACHEMENT = JSON.parse(readFileSync(join(BOITE, 'rattachement.json'), 'utf8'));
// La version du générateur qui a produit l'arbre, que lit le contrôle des kits : depuis 1.8.0, les kits au contrat.
const VERSION = versionDeLArbre(join(BOITE, 'rattachement.json'));
const CONTROLEUR = join(BOITE, 'controler-criteres.mjs');
const outil = (nom, ...args) => spawnSync(process.execPath, [join(BOITE, nom), ...args], { encoding: 'utf8' });

/**
 * Copie de l'exemple et de ses trois dépôts, éventuellement retouchée : chaque chemin part du dossier de l'exemple,
 * `tickets/…`, `back/…` ou `front/…`. Le projet est le dépôt de tickets.
 */
function copie(retouches = {}) {
  const base = join(temporaire('projet-'), 'exemple');
  cpSync(EXEMPLE, base, { recursive: true });
  for (const [rel, modifier] of Object.entries(retouches)) {
    const chemin = join(base, ...rel.split('/'));
    const avant = readFileSync(chemin, 'utf8');
    const apres = modifier(avant);
    assert.notEqual(apres, avant, `${rel} : retouche sans effet`);
    writeFileSync(chemin, apres);
  }
  const projet = join(base, TICKETS);
  return { base, projet, dossier: join(projet, ...DOSSIER) };
}
/** Un chemin du dépôt de tickets, depuis le dossier de l'exemple. */
const T = (rel) => `${TICKETS}/${rel}`;
const json = (modifier) => (texte) => {
  const objet = JSON.parse(texte);
  modifier(objet);
  return `${JSON.stringify(objet, null, 2)}\n`;
};
const rattachementAvec = (modifier) => {
  const r = structuredClone(RATTACHEMENT);
  modifier(r);
  return r;
};
const kit = (nom) => T(`docs/demandes/${CLE}/kits/${nom}.json`);
// Le recensement dev versionné : ses commits, dans l'ordre, chacun dans son dépôt.
const DEV = JSON.parse(readFileSync(join(PROJET, ...DOSSIER, 'kits', 'dev.json'), 'utf8'));
const court = (k) => DEV.commits[k].sha.slice(0, 7);
const dernierDe = (depot) => DEV.commits.filter((c) => (c.depot ?? TICKETS) === depot).at(-1).sha.slice(0, 7);

// ---- P8 : documents de la clé ----

test('P8 : les documents de l\'exemple passent controler-criteres et verifier-documents, livrés par le skill racine', () => {
  const dossier = join(PROJET, ...DOSSIER);
  const c = outil('controler-criteres.mjs', dossier);
  assert.equal(c.status, 0, c.stdout);
  assert.match(c.stdout, /ABCDE-3620 : 1 US, 5 critères \(5 validés, 0 en attente, 0 à valider, 0 retirés\), 7 scénarios, 6 exigences/);
  assert.match(c.stdout, /\naucun écart\n/);
  const d = outil('verifier-documents.mjs', dossier, '--rattachement', join(BOITE, 'rattachement.json'));
  assert.equal(d.status, 0, d.stderr);
  assert.match(d.stdout, /ABCDE-3620 : documents conformes ; controler-criteres sans écart ; 5 critères repris ; 13 critères de sous-tickets rattachés et illustrés ; 7 scénarios/);
});

const documentsAlteres = [
  ['critère de la racine reformulé dans us.md', { [T(`docs/demandes/${CLE}/us.md`)]: (t) => t.replace('renvoie CommandeDto, inchangée.', 'renvoie un CommandeDto inchangé.') },
    /ABCDE-3620-CA01 : énoncé différent du critère ABCDE-3620:C1, qui se reprend mot pour mot/],
  ['critère de la racine marqué « proposé »', { [T(`docs/demandes/${CLE}/us.md`)]: (t) => t.replace('| repris | ticket racine, critère C4 |', '| proposé | ticket racine, critère C4 |') },
    /ABCDE-3620-CA04 : origine « proposé », attendu « repris »/],
  ['scénario d\'une feuille back sans l\'étiquette de sa couche', { [T(`docs/demandes/${CLE}/${CLE}.feature`)]: (t) => t.replace('@ABCDE-3620-S04 @ABCDE-3620-CA04 @back', '@ABCDE-3620-S04 @ABCDE-3620-CA04') },
    /ABCDE-3620-1\.1:C1 : aucun scénario de ABCDE-3620-CA04 ne porte @back/],
  ['critère sans scénario', { [T(`docs/demandes/${CLE}/${CLE}.feature`)]: (t) => t.replace('@ABCDE-3620-S06 @ABCDE-3620-CA05 @front', '@ABCDE-3620-S06 @front').replace('@ABCDE-3620-S05 @ABCDE-3620-CA05 @back @front', '@ABCDE-3620-S05 @back @front').replace('@ABCDE-3620-S07 @ABCDE-3620-CA05 @back @front', '@ABCDE-3620-S07 @back @front') },
    /ABCDE-3620-2:C1 : aucun scénario n'illustre ABCDE-3620-CA05/],
  ['écart signalé par le script d\'agent-tdd-jira', { [T(`docs/demandes/${CLE}/us.md`)]: (t) => t.replace('| validé | S05, S06, S07 |', '| validé | S05, S06 |') },
    /controler-criteres : D10\.INV-7 : ABCDE-3620-CA05 : us\.md annonce S05, S06, le fichier Gherkin donne S05, S06, S07/],
  ['demande.json à un autre schéma', { [T(`docs/demandes/${CLE}/demande.json`)]: json((d) => { d.schemaVersion = 2; }) },
    /demande\.json : schemaVersion 2, attendu 1/],
  ['demande.json sans liste de commentaires', { [T(`docs/demandes/${CLE}/demande.json`)]: json((d) => { delete d.commentaires; }) },
    /demande\.json : commentaires doit être une liste/],
];
for (const [nom, retouches, motif] of documentsAlteres) {
  test(`P8 : écart relevé, ${nom}`, () => {
    const { dossier } = copie(retouches);
    const { ecarts } = controlerDocuments(dossier, RATTACHEMENT, CONTROLEUR);
    attendreEcart(ecarts, motif);
  });
}

test('P8 : chaque scénario que déclare l\'arbre est dans le fichier Gherkin, sous son titre et avec ses critères', () => {
  const dossier = join(PROJET, ...DOSSIER);
  const declares = (modifier = () => {}) => rattachementAvec((r) => {
    r.scenarios = [
      { id: 'ABCDE-3620-S01', titre: "Sans paramètre, la réponse reste celle d'avant le ticket", ca: ['ABCDE-3620-CA01'] },
      { id: 'ABCDE-3620-S05', titre: "Une ligne ajoutée apparaît à l'écran et met à jour la date-heure", ca: ['ABCDE-3620-CA05'] },
    ];
    modifier(r.scenarios);
  });
  const conforme = controlerDocuments(dossier, declares(), CONTROLEUR);
  assert.deepStrictEqual(conforme.ecarts, []);
  assert.match(conforme.bilan, /7 scénarios, dont les 2 que déclare l'arbre$/);
  assert.deepStrictEqual(controlerDocuments(dossier, declares((x) => { x.push({ id: 'ABCDE-3620-S09', titre: 'Absent', ca: ['ABCDE-3620-CA01'] }); }), CONTROLEUR).ecarts, ['ABCDE-3620-S09 déclaré par l\'arbre, absent du fichier Gherkin']);
  assert.deepStrictEqual(controlerDocuments(dossier, declares((x) => { x[0].titre = 'Un autre titre'; }), CONTROLEUR).ecarts, ["ABCDE-3620-S01 : titre « Sans paramètre, la réponse reste celle d'avant le ticket », attendu « Un autre titre »"]);
  assert.deepStrictEqual(controlerDocuments(dossier, declares((x) => { x[1].ca.push('ABCDE-3620-CA02'); }), CONTROLEUR).ecarts, ['ABCDE-3620-S05 : n\'éprouve pas ABCDE-3620-CA02, que l\'arbre lui attribue']);
  // 1.1.1 : un scénario qui dit ses couches porte l'étiquette de chacune.
  const couches = (k, c, e) => (x) => Object.assign(x[k], { couches: c, etiquettes: e });
  assert.deepStrictEqual(controlerDocuments(dossier, declares(couches(1, ['backend', 'frontend'], ['@back', '@front'])), CONTROLEUR).ecarts, []);
  assert.deepStrictEqual(controlerDocuments(dossier, declares(couches(0, ['persistance', 'frontend'], ['@back', '@front'])), CONTROLEUR).ecarts, ['ABCDE-3620-S01 : ne porte pas @front, l\'étiquette d\'une couche qu\'il touche selon l\'arbre (persistance, frontend)']);
});

test('P8 : une image de l\'objectif d\'une feuille doit figurer parmi les pièces de demande.json', () => {
  const image = `docs/demandes/${CLE}/ABCDE-3620-2/objectif-01.png`;
  const avecImage = rattachementAvec((r) => { r.noeuds.find((n) => n.reference === 'ABCDE-3620-2').images = [image]; });
  const { dossier } = copie();
  attendreEcart(controlerDocuments(dossier, avecImage, CONTROLEUR).ecarts, /image de l'objectif docs\/demandes\/ABCDE-3620\/ABCDE-3620-2\/objectif-01\.png \(ABCDE-3620-2\) absente des pièces/);
  const piece = copie({ [T(`docs/demandes/${CLE}/demande.json`)]: json((d) => { d.pieces.push({ type: 'image/png', emplacement: 'ticket.toml', taille: 0, fichier: 'ABCDE-3620-2/objectif-01.png' }); }) });
  assert.deepStrictEqual(controlerDocuments(piece.dossier, avecImage, CONTROLEUR).ecarts, []);
});

test('P8 : le dossier porte la clé, et les trois documents sont là', () => {
  const { projet, dossier } = copie();
  const ailleurs = join(projet, 'docs', 'demandes', 'AUTRE-1');
  cpSync(dossier, ailleurs, { recursive: true });
  attendreEcart(controlerDocuments(ailleurs, RATTACHEMENT, CONTROLEUR).ecarts, /le dossier doit porter la clé ABCDE-3620/);
  const vide = join(projet, 'vide', CLE);
  mkdirSync(vide, { recursive: true });
  attendreEcart(controlerDocuments(vide, RATTACHEMENT, CONTROLEUR).ecarts, /demande absent/);
  assert.equal(outil('verifier-documents.mjs', dossier).status, 2);
});

// ---- P9 : kits dev, test et démo, remise à Agent2Test ----

test('P9 : les kits de l\'exemple sont complets et vérifiés, et la remise est conforme', () => {
  const r = outil('verifier-kits.mjs', join(PROJET, ...DOSSIER), '--rattachement', join(BOITE, 'rattachement.json'));
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout.trim(), 'ABCDE-3620 : kits dev, test et démo complets et vérifiés ; remise agent2test.remise/2 conforme ; kits dev et démo au contrat socle-acceptable.kit/1');
});

test('P9, depuis 1.8.0 : les recensements et la remise se contrôlent seuls, avant les kits dev et démo au contrat, que le contrôle suivant exige, un kit dev par dépôt de l\'application depuis 1.9.0', () => {
  const { dossier } = copie();
  for (const f of ['dev-001-back.json', 'dev-001-back.patch', 'dev-002-front.json', 'dev-002-front.patch', 'demo-001.json', 'demo-001.patch']) rmSync(join(dossier, 'kits', f));
  const avant = outil('verifier-kits.mjs', dossier, '--rattachement', join(BOITE, 'rattachement.json'), '--recensements');
  assert.equal(avant.status, 0, avant.stderr);
  assert.equal(avant.stdout.trim(), 'ABCDE-3620 : kits dev, test et démo complets et vérifiés ; remise agent2test.remise/2 conforme ; kits dev et démo au contrat à remettre, puis à contrôler');
  const apres = outil('verifier-kits.mjs', dossier, '--rattachement', join(BOITE, 'rattachement.json'));
  assert.equal(apres.status, 1);
  assert.match(apres.stderr, /ÉCART {2}kit dev au contrat absent : kits\/dev-<nnn>-back\.json, que produit acceptable\.mjs kit --dev --depot back\nÉCART {2}kit dev au contrat absent : kits\/dev-<nnn>-front\.json, que produit acceptable\.mjs kit --dev --depot front\nÉCART {2}kit demo au contrat absent : kits\/demo-<nnn>\.json, que produit acceptable\.mjs kit --demo\n/);
});

/** Les empreintes des commits du ticket, dans l'ordre de l'historique, sans ceux de la base de chaque dépôt. */
const duTicket = (empreintes) => empreintes.filter((_, i) => !HISTORIQUE.commits[i].branche);

/** Le recensement dev et la remise suivent les empreintes d'un historique reconstruit autrement. */
function suivre(base, empreintes) {
  const shas = duTicket(empreintes);
  const chemin = join(base, ...kit('dev').split('/'));
  writeFileSync(chemin, json((d) => { d.commits.forEach((c, i) => { c.sha = shas[i]; }); })(readFileSync(chemin, 'utf8')));
  const dernier = (depot) => shas.filter((_, i) => COMMITS_DU_TICKET[i].depot === depot).at(-1);
  const remise = join(base, ...kit('remise-agent2test').split('/'));
  writeFileSync(remise, json((d) => { d.tickets.commit = dernier(TICKETS); for (const x of d.depots) x.commit = dernier(x.nom); })(readFileSync(remise, 'utf8')));
  return shas;
}

test('P9 : l\'historique se reconstruit à l\'identique, et le kit dev s\'y vérifie avec --depot', () => {
  // Depuis 1.9.0, dans les trois dépôts de l'exemple : le dépôt de tickets, le back et le front.
  const { base, dossier } = copie();
  const empreintes = construireDepot(base);
  const dev = JSON.parse(readFileSync(join(base, ...kit('dev').split('/')), 'utf8'));
  assert.deepStrictEqual(dev.commits.map((c) => c.sha), duTicket(empreintes), 'commits non reproductibles : le kit dev ne correspond plus à l\'historique reconstruit');
  assert.deepStrictEqual(dev.commits.map((c) => c.depot ?? TICKETS), COMMITS_DU_TICKET.map((c) => c.depot), 'chaque commit dans son dépôt, les documents au dépôt de tickets');
  assert.equal(HISTORIQUE.commits.length, empreintes.length);
  const r = outil('verifier-kits.mjs', dossier, '--rattachement', join(BOITE, 'rattachement.json'), '--depot');
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /commits et branches vérifiés dans leurs dépôts/);
  // Un fichier suivi modifié après le dernier commit rendrait la remise périmée pour Agent2Test.
  writeFileSync(join(base, 'back', 'src', 'main', 'java', 'fr', 'exemple', 'commande', 'LignesCommandeEtag.java'), '// retouche\n');
  attendreEcart(controlerKits(dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts, /dans le dépôt de l'application « back », fichier suivi modifié depuis le dernier commit, src\/main\/java\/fr\/exemple\/commande\/LignesCommandeEtag\.java/);
});

test('P9, depuis 1.9.0 : avec --depot, chaque dépôt de la remise à la tête qu\'elle nomme ; un commit cherché dans un autre dépôt que le sien est relevé', () => {
  const { base, dossier } = copie();
  construireDepot(base);
  // La tête du front avance : la remise ne la nomme plus, et le kit dev n'y finit plus.
  execFileSync('git', ['-C', join(base, 'front'), '-c', 'user.name=Epreuve', '-c', 'user.email=epreuve@exemple.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', 'ABCDE-3620 : [É5-UI] chore(angular): suite']);
  const ecarts = controlerKits(dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts;
  attendreEcart(ecarts, new RegExp(`dans le dépôt de l'application « front », la branche feature/ABCDE-3620-commande-resume-temps-reel finit par [0-9a-f]{7}, le kit par ${dernierDe('front')}`));
  attendreEcart(ecarts, new RegExp(`remise agent2test : dépôt « front », commit ${dernierDe('front')}, alors que sa tête est [0-9a-f]{7}`));
  // Un commit du back déclaré au front : absent du dépôt qu'il nomme.
  const autre = copie({ [kit('dev')]: json((d) => { d.commits[1].depot = 'front'; }) });
  construireDepot(autre.base);
  attendreEcart(controlerKits(autre.dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts, new RegExp(`kit dev : commit ${court(1)} absent du dépôt de l'application « front »`));
});

test('P9 : avec --depot, un commit de tâche sans la ligne « Tâche » est relevé', () => {
  const { base, dossier } = copie();
  const historique = structuredClone(HISTORIQUE);
  historique.commits.at(-1).sous_ticket = CLE; // message sans la ligne du sous-ticket
  const shas = suivre(base, construireDepot(base, { historique }));
  const { ecarts } = controlerKits(dossier, RATTACHEMENT, { depot: true, version: VERSION });
  assert.deepStrictEqual(ecarts, [`kit dev : commit ${shas.at(-1).slice(0, 7)} sans la ligne « Tâche : ABCDE-3620-2 » (« Sous-ticket : ABCDE-3620-2 » avant la 1.1.0)`]);
});

/** Dépôts de l'exemple dont on réécrit le corps des commits ; le kit dev et la remise suivent les empreintes. */
function depotAvecCorps(corps) {
  const { base, dossier } = copie();
  const historique = structuredClone(HISTORIQUE);
  historique.commits.forEach((c, i) => { const x = corps(c, i); if (x !== undefined) c.corps = x; });
  const empreintes = construireDepot(base, { historique });
  suivre(base, empreintes);
  return { dossier, empreintes, historique };
}

test('P9 : avec --depot, la ligne « Tâche » vaut celle d\'avant la 1.1.0, et la ligne « Scénario » est celle du titre', () => {
  const tache = (c) => (c.branche || c.sous_ticket === CLE ? undefined : `Tâche : ${c.sous_ticket}`);
  const avecTache = depotAvecCorps(tache);
  assert.ok(avecTache.historique.commits.some((c) => /^Tâche : ABCDE-3620-/.test(c.corps ?? '')), 'les corps citent la tâche');
  assert.deepStrictEqual(controlerKits(avecTache.dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts, []);
  const k = HISTORIQUE.commits.findIndex((c) => / S\d{2} : /.test(c.titre) && c.sous_ticket !== CLE);
  const s = / (S\d{2}) : /.exec(HISTORIQUE.commits[k].titre)[1];
  const autre = s === 'S01' ? 'S02' : 'S01';
  const faux = depotAvecCorps((c, i) => (i === k ? `${tache(c)}\nScénario : ${CLE}-${autre}\nThème : persistance` : tache(c)));
  assert.deepStrictEqual(controlerKits(faux.dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts, [`kit dev : commit ${faux.empreintes[k].slice(0, 7)}, ligne « Scénario : ${CLE}-${autre} » différente du scénario de son titre (${CLE}-${s})`]);
  const juste = depotAvecCorps((c, i) => (i === k ? `${tache(c)}\nScénario : ${CLE}-${s}\nThème : persistance` : tache(c)));
  assert.deepStrictEqual(controlerKits(juste.dossier, RATTACHEMENT, { depot: true, version: VERSION }).ecarts, []);
});

const kitsAlteres = [
  ['fichier de test modifié après le kit', { 'back/src/test/java/fr/exemple/commande/CommandeControllerSansVueTest.java': (t) => t.replace('reponseInchangeeSansParametre', 'autreNom') },
    /kit test : back\/src\/test\/java\/fr\/exemple\/commande\/CommandeControllerSansVueTest\.java, empreinte différente de celle du kit/],
  ['feuille sans commit', { [kit('dev')]: json((d) => { d.commits = d.commits.filter((c) => c.sous_ticket !== 'ABCDE-3620-2'); }) },
    /kit dev : aucun commit pour ABCDE-3620-2/],
  ['titre de commit sans l\'étiquette de son slot', { [kit('dev')]: json((d) => { d.commits[1].titre = 'ABCDE-3620 S04 : feat(jpa): agrégat'; }) },
    /kit dev : titre de commit hors format, « ABCDE-3620 S04 : feat\(jpa\): agrégat »/],
  ['champ inconnu dans le kit dev', { [kit('dev')]: json((d) => { d.auteur = 'x'; }) },
    /kit dev : champ inconnu auteur/],
  ['remise d\'un nœud absente du kit dev', { [kit('dev')]: json((d) => { d.remises = d.remises.filter((r) => !r.includes('ABCDE-3620-1/')); }) },
    /kit dev : remise de ABCDE-3620-1 absente, docs\/demandes\/ABCDE-3620\/ABCDE-3620-1\/remise\.md/],
  ['scénario sans test', { [kit('test')]: json((d) => { d.tests = d.tests.filter((t) => !t.scenarios.includes('ABCDE-3620-S06')); }) },
    /kit test : aucun test pour ABCDE-3620-S06/],
  ['test qui ne porte pas l\'étiquette du scénario cité', { [kit('test')]: json((d) => { d.tests[2].scenarios = ['ABCDE-3620-S02']; }) },
    /kit test : back\/src\/test\/java\/fr\/exemple\/commande\/CommandeControllerSansVueTest\.java ne porte pas l'étiquette de ABCDE-3620-S02/],
  ['matrice qui omet un scénario', { [T(`docs/demandes/${CLE}/kits/matrice.md`)]: (t) => t.replace(/^.*@ABCDE-3620-S06.*\n/m, '') },
    /kit test : la matrice ne cite pas ABCDE-3620-S06/],
  ['parcours de démonstration qui omet un scénario', { [kit('demo')]: json((d) => { d.scenarios = d.scenarios.filter((s) => s !== 'ABCDE-3620-S06'); }) },
    /kit démo : scénarios attendus, ABCDE-3620-S05, ABCDE-3620-S06, ABCDE-3620-S07/],
  ['démonstration sans commande de lancement', { [kit('demo')]: json((d) => { d.commandes = []; }) },
    /kit démo : commandes de lancement absentes/],
  ['remise sans un scénario jouable', { [kit('remise-agent2test')]: json((d) => { d.jouables = ['ABCDE-3620-S05', 'ABCDE-3620-S07']; d.nonJouables.push({ scenario: 'ABCDE-3620-S06', motif: 'oubli' }); }) },
    /remise agent2test : jouables ABCDE-3620-S05, ABCDE-3620-S07, attendu ABCDE-3620-S05, ABCDE-3620-S06, ABCDE-3620-S07/],
  ['remise au schéma fermé, champ inconnu', { [kit('remise-agent2test')]: json((d) => { d.jeton = 'x'; }) },
    /remise agent2test : champ inconnu jeton/],
  ['remise sur un autre commit du dépôt de tickets que celui du kit dev', { [kit('remise-agent2test')]: json((d) => { d.tickets.commit = 'a'.repeat(40); }) },
    new RegExp(`remise agent2test : tickets\\.commit aaaaaaa, alors que le kit dev finit par ${dernierDe(TICKETS)} au dépôt de tickets`)],
  ['remise sur un autre commit du back que la tête du kit dev', { [kit('remise-agent2test')]: json((d) => { d.depots[0].commit = 'b'.repeat(40); }) },
    new RegExp(`remise agent2test : dépôt « back », commit bbbbbbb, alors que le kit dev y finit par ${dernierDe('back')}`)],
  ['remise sans un dépôt de l\'application, depuis 1.9.0', { [kit('remise-agent2test')]: json((d) => { d.depots = d.depots.filter((x) => x.nom !== 'front'); }) },
    /remise agent2test : dépôt de l'application « front » absent ; la remise les nomme tous, que le ticket les touche ou non/],
  ['remise sans la plage d\'un dépôt que le ticket touche, depuis 1.9.0', { [kit('remise-agent2test')]: json((d) => { delete d.depots[1].changements; }) },
    /remise agent2test : dépôt « front », que le ticket touche, sans sa plage de changements/],
  ['remise au format d\'avant 1.9.0, d\'un seul dépôt', { [kit('remise-agent2test')]: json((d) => { d.format = 'agent2test.remise/1'; }) },
    /remise agent2test : format agent2test\.remise\/1, attendu agent2test\.remise\/2/],
  ['commit du livrable sans son dépôt de l\'application, depuis 1.9.0', { [kit('dev')]: json((d) => { delete d.commits[1].depot; }) },
    new RegExp(`kit dev : commit ${court(1)} du livrable sans son dépôt de l'application, depot \\(generateur-skill-ticket:D12\\.INV-4\\)`)],
  ['commit des documents de la clé attribué à un dépôt de l\'application, depuis 1.9.0', { [kit('dev')]: json((d) => { d.commits[0] = { depot: 'back', ...d.commits[0] }; }) },
    new RegExp(`kit dev : commit ${court(0)}, du domaine C7E, au dépôt de tickets, sans depot \\(generateur-skill-ticket:D12\\.INV-1\\)`)],
  ['commit d\'un dépôt que docs/c7e/depots.json ne nomme pas, depuis 1.9.0', { [kit('dev')]: json((d) => { d.commits[1].depot = 'api'; }) },
    new RegExp(`kit dev : commit ${court(1)}, dépôt de l'application « api » inconnu de docs/c7e/depots\\.json`)],
  ['remise dont une source a changé', { [T(`docs/demandes/${CLE}/${CLE}.feature`)]: (t) => `${t}\n` },
    /remise agent2test : docs\/demandes\/ABCDE-3620\/ABCDE-3620\.feature, empreinte différente du fichier/],
  ['remise sans le rôle des scénarios', { [kit('remise-agent2test')]: json((d) => { d.roles = []; }) },
    /remise agent2test : rôles attendus, GESTIONNAIRE \(étiquettes @role-\)/],
  ['capture de l\'écran livré au recensement démo, depuis 1.8.0', { [kit('demo')]: json((d) => { d.captures[0].capture = d.parcours; }) },
    /kit démo : capture de ABCDE-3620-S05 à null : depuis 1\.8\.0, elle se prend sur la démo/],
  ['scénario du parcours sans son entrée au recensement démo', { [kit('demo')]: json((d) => { d.captures = d.captures.filter((c) => c.scenario !== 'ABCDE-3620-S07'); }) },
    /kit démo : ABCDE-3620-S07 sans son entrée de capture, son image de l'objectif ou null/],
  ['patch du kit dev du back modifié depuis sa remise', { [T(`docs/demandes/${CLE}/kits/dev-001-back.patch`)]: (t) => `${t}\n` },
    /kit dev dev-001-back\.json : patch absent, ou modifié depuis sa remise/],
  ['kit démo au contrat sur un autre noyau que le socle inclus', { [T(`docs/demandes/${CLE}/kits/demo-001.json`)]: json((d) => { d.noyau.version = '1.1.0'; }) },
    /kit demo demo-001\.json : noyau 1\.1\.0, autre que le socle inclus, 1\.2\.0/],
];
for (const [nom, retouches, motif] of kitsAlteres) {
  test(`P9 : écart relevé, ${nom}`, () => {
    const { dossier } = copie(retouches);
    attendreEcart(controlerKits(dossier, RATTACHEMENT, { version: VERSION }).ecarts, motif);
  });
}

test('P9 : chaque image de l\'objectif figure au recensement démo, à un scénario du parcours', () => {
  const image = `docs/demandes/${CLE}/ABCDE-3620-2/objectif-01.png`;
  const avecImage = rattachementAvec((r) => { r.noeuds.find((n) => n.reference === 'ABCDE-3620-2').images = [image]; });
  const { dossier } = copie();
  attendreEcart(controlerKits(dossier, avecImage, { version: VERSION }).ecarts, /kit démo : l'image de l'objectif docs\/demandes\/ABCDE-3620\/ABCDE-3620-2\/objectif-01\.png \(ABCDE-3620-2\) n'est à aucun scénario du parcours/);
});

test('P9 : prévision de jouabilité selon les règles du module plan d\'Agent2Test', () => {
  const criteres = new Map([['ABCDE-3620-CA01', { statut: 'validé' }], ['ABCDE-3620-CA02', { statut: 'en attente de Q1' }]]);
  const s = (...etiquettes) => ({ etiquettes });
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA01', '@back', '@front', '@role-GESTIONNAIRE'), criteres), null);
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA01', '@back'), criteres), 'limité au back');
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA01', '@front', '@propose'), criteres), 'proposé, non validé');
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA02', '@front', '@en-attente'), criteres), 'en attente');
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA01', '@front', '@redemarrage'), criteres), 'non automatisable');
  assert.equal(motifNonJouable(s('@ABCDE-3620-CA02', '@front'), criteres), 'critère non validé');
});

test('P9 : ligne de commande, codes de sortie', () => {
  const { dossier } = copie({ [kit('demo')]: json((d) => { d.commandes = []; }) });
  const ko = outil('verifier-kits.mjs', dossier, '--rattachement', join(BOITE, 'rattachement.json'));
  assert.equal(ko.status, 1);
  assert.match(ko.stderr, /^ÉCART {2}kit démo : commandes de lancement absentes$/m);
  assert.equal(outil('verifier-kits.mjs', dossier).status, 2);
  assert.equal(outil('verifier-kits.mjs').status, 2);
});

// ---- 1.7.0 : les scénarios d'un nœud, et rien d'autre ----

const FEATURE = join(PROJET, ...DOSSIER, `${CLE}.feature`);
/** Scénarios du fichier Gherkin, relus sans l'outil : identifiant, étiquettes, et leur texte du commentaire au dernier pas. */
const scenariosDuFichier = (texte) => texte.replace(/\r\n/g, '\n').split(/\n\n+/).filter((p) => /^\s*Scénario\s*:/m.test(p)).map((p) => ({
  id: /@(ABCDE-3620-S\d+)/.exec(p)[1],
  etiquettes: p.split('\n').filter((l) => l.trim().startsWith('@')).flatMap((l) => l.trim().split(/\s+/)),
  texte: p.replace(/\n+$/, ''),
}));

test('1.7.0 : les scénarios d\'une feuille et de son agent, mot pour mot, avec l\'en-tête et le contexte du fichier, et rien d\'autre', () => {
  const texte = readFileSync(FEATURE, 'utf8');
  const tous = scenariosDuFichier(texte);
  const entete = texte.replace(/\r\n/g, '\n').split(/\n\n(?=\s*# CA :)/)[0];
  assert.equal(extraireScenarios(texte), `${texte.replace(/\r\n/g, '\n').replace(/\n+$/, '')}\n`, 'sans filtre, le fichier entier');
  for (const [cas, couches] of [[['CA03', 'CA04'], ['@back']], [['CA01', 'CA02', 'CA03', 'CA05'], ['@back']], [['CA05', 'CA06', 'CA07'], ['@front']], [['CA01', 'CA07'], ['@back', '@front']]]) {
    const etiquettes = cas.map((c) => `@${CLE}-${c}`);
    const sortie = extraireScenarios(texte, { cas: etiquettes, couches });
    const attendus = tous.filter((s) => s.etiquettes.some((e) => etiquettes.includes(e)) && s.etiquettes.some((e) => couches.includes(e)));
    assert.ok(attendus.length > 0, `${cas} ${couches}`);
    assert.deepStrictEqual([...sortie.matchAll(/@(ABCDE-3620-S\d+)/g)].map((m) => m[1]), attendus.map((s) => s.id), `${cas} ${couches}`);
    assert.ok(sortie.startsWith(`${entete}\n`), 'en-tête, fonctionnalité et contexte en tête');
    for (const s of attendus) assert.ok(sortie.includes(s.texte), `${s.id} mot pour mot`);
    assert.equal(sortie, [entete, ...attendus.map((s) => s.texte)].join('\n\n') + '\n', `${cas} ${couches} : rien d'autre`);
  }
});

test('1.7.0 : règles, contexte d\'une règle, exemples, étiquettes héritées et scénarios sans ligne vide entre eux', () => {
  const texte = [
    '# language: fr',
    '@lot-1',
    'Fonctionnalité: Essai',
    '',
    '  Contexte:',
    '    Étant donné un contexte commun',
    '',
    '  @back',
    '  Règle: Règle back',
    '',
    '    Contexte:',
    '      Étant donné un contexte de règle',
    '',
    '    @K-CA01',
    '    Scénario: Premier',
    '      Alors un',
    '    @K-CA02',
    '    Plan du scénario: Second',
    '      Alors <n>',
    '',
    '      Exemples:',
    '        | n |',
    '        | 2 |',
    '',
    '  Règle: Règle front',
    '',
    '    @K-CA01 @front',
    '    Scénario: Troisième',
    '      Alors trois',
    '',
  ].join('\n');
  const lignes = (s) => s.split('\n');
  const premier = extraireScenarios(texte, { cas: ['@K-CA01'], couches: ['@back'] });
  assert.ok(premier.includes('  Règle: Règle back\n\n    Contexte:\n      Étant donné un contexte de règle'), 'la règle d\'un scénario retenu, avec son contexte');
  assert.ok(premier.includes('    Scénario: Premier\n      Alors un'), premier);
  for (const absent of ['Second', 'Exemples:', 'Règle front', 'Troisième']) assert.ok(!premier.includes(absent), `${absent} :\n${premier}`);
  const second = extraireScenarios(texte, { cas: ['@K-CA02'], couches: ['@back'] });
  assert.ok(second.includes('Plan du scénario: Second') && second.includes('      Exemples:\n        | n |\n        | 2 |'), second);
  assert.ok(!second.includes('Scénario: Premier'), second);
  const troisieme = extraireScenarios(texte, { cas: ['@K-CA01'], couches: ['@front'] });
  assert.deepStrictEqual(lignes(troisieme).filter((l) => /:\s*\S/.test(l) && !l.includes('Étant')).map((l) => l.trim()), ['# language: fr', 'Fonctionnalité: Essai', 'Règle: Règle front', 'Scénario: Troisième']);
  // L'étiquette de la fonctionnalité vaut pour tous ses scénarios.
  assert.equal(extraireScenarios(texte, { couches: ['@lot-1'] }), `${texte.replace(/\n+$/, '')}\n`);
  assert.equal(extraireScenarios(texte.replace(/\n/g, '\r\n'), { cas: ['@K-CA01'], couches: ['@back'] }), premier, 'fins de ligne CRLF admises');
});

test('1.7.0 : scenarios en ligne de commande ; codes de sortie', () => {
  const r = outil('verifier-documents.mjs', 'scenarios', FEATURE, '--cas', `@${CLE}-CA03,@${CLE}-CA04`, '--couches', '@back');
  assert.equal(r.status, 0, r.stderr);
  assert.equal(r.stdout, extraireScenarios(readFileSync(FEATURE, 'utf8'), { cas: [`@${CLE}-CA03`, `@${CLE}-CA04`], couches: ['@back'] }));
  const absent = outil('verifier-documents.mjs', 'scenarios', join(temporaire('gherkin-'), 'absent.feature'));
  assert.equal(absent.status, 1);
  assert.match(absent.stderr, /^fichier Gherkin absent : /);
  const muet = () => {};
  for (const args of [['scenarios'], ['scenarios', '--cas', 'x'], ['scenarios', FEATURE, '--cas'], ['scenarios', FEATURE, '--inconnue', 'x']]) {
    assert.equal(verifierDocuments(args, muet, muet), 2, args.join(' '));
  }
});
