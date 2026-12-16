// Recette du dépôt de tickets du générateur (generateur-skill-ticket, D12, depuis 1.9.0) : tout ce qu'écrivent le
// générateur et ses arbres va au dépôt de tickets de l'application, que tient l'orchestrateur C7E (D14), et les dépôts
// de l'application ne reçoivent que le livrable de chaque ticket. Chaque outil qui écrit passe d'abord la garde de
// l'orchestrateur, outils/depots.mjs, recopiée à l'identique dans le skill racine ; la garde de l'arbre refuse d'écrire
// dans un dépôt de l'application ce qui n'est pas le livrable, et git remote ; la génération n'écrit dans aucun d'eux ;
// un arbre installé avant 1.9.0 dans un dépôt de l'application ne se réinstalle pas, et s'y retire sans rien écrire.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { relire } from '../../../tools/bundle.mjs';
import { lireTexte } from '../outils/referentiel.mjs';
import { deposer, lireChamp } from '../outils/champ.mjs';
import { confronter, principal as garde, repondre, verifier } from '../outils/acceptable.mjs';
import { noter } from '../outils/apprentissage.mjs';
import { exporter } from '../outils/observation.mjs';
import { generer, sortieDansUneApplication } from '../outils/monteur.mjs';
import { CONTEXTE, RATTACHEMENT, TRANSMISSION_RACINE } from './champ-scenarios.mjs';
import { depotDeTickets, depotGit, git } from './depot-de-tickets.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const OUTILS = join(ICI, '..', 'outils');
const EXEMPLES = join(ICI, '..', 'exemples');
const TRANSMISSIONS = join(EXEMPLES, 'ABCDE-3620-skills', 'transmissions');
// Un vrai arbre d'avant 1.9.0 : les transmissions de l'exemple ABCDE-3620 que produisait le générateur 1.8.3, tirées
// telles quelles de l'historique du dépôt, au commit ba8d034, comme donnée d'épreuve.
const TRANSMISSIONS_1_8_3 = join(ICI, 'arbre-1.8.3', 'transmissions');
const CLE = CONTEXTE.cle;
const DEV = 'Développeur d\'exemple';
const MODELE_INVARIANTS = readFileSync(join(ICI, '..', '..', 'orchestrateur-c7e', 'meso-contrats.md'), 'utf8');
const temporaire = (prefixe) => realpathSync.native(mkdtempSync(join(tmpdir(), prefixe)));
const noeud = (args, cwd) => spawnSync(process.execPath, args, { encoding: 'utf8', cwd, env: { ...process.env, SKILL_TICKET_GEMINI: '' } });
const FICHIER_RATTACHEMENT = join(temporaire('rattachement-'), 'rattachement.json');
writeFileSync(FICHIER_RATTACHEMENT, JSON.stringify(RATTACHEMENT));

/** Le fichier d'invariants et les manifestes des skills installés, dans le dépôt de tickets, pour la garde. */
function installerLArbre(p) {
  const fichiers = relire(lireTexte(TRANSMISSION_RACINE)).fichiers;
  mkdirSync(join(p, 'docs', 'c7e'), { recursive: true });
  writeFileSync(join(p, 'docs', 'c7e', 'meso-contrats.md'), MODELE_INVARIANTS);
  mkdirSync(join(p, '.gemini', 'skills', 'ticket-abcde-3620'), { recursive: true });
  writeFileSync(join(p, '.gemini', 'skills', 'ticket-abcde-3620', 'manifest.json'), fichiers.find((f) => f.rel === 'manifest.json').contenu);
}

/** Un dépôt de tickets conforme, ses dépôts du back et du front, l'arbre installé. */
function conforme() {
  const { projet: p, application } = depotDeTickets(join(temporaire('d12-'), 'tickets'), { application: ['back', 'front'] });
  installerLArbre(p);
  return { p, ...application, dossier: join(p, 'docs', 'demandes', CLE) };
}

/** Les projets qui ne sont pas un dépôt de tickets conforme, chacun avec l'écart que la garde dit. */
function nonConformes() {
  const cas = [];
  const horsDeGit = join(temporaire('d12-hors-'), 'tickets');
  mkdirSync(horsDeGit, { recursive: true });
  installerLArbre(horsDeGit);
  cas.push(['hors de Git', horsDeGit, /n'est pas un dépôt Git : le dépôt de tickets est un dépôt Git du poste/]);
  const distant = conforme();
  git(distant.p, 'remote', 'add', 'origin', 'https://forge.exemple.invalid/equipe/tickets.git');
  cas.push(['un dépôt distant', distant.p, /le dépôt de tickets a un dépôt distant, origin : il reste sur le poste et ne se pousse jamais/]);
  const sansDepots = join(temporaire('d12-sans-'), 'tickets');
  depotGit(sansDepots);
  installerLArbre(sansDepots);
  cas.push(['sans docs/c7e/depots.json', sansDepots, /pas un dépôt de tickets : docs\/c7e\/depots\.json absent/]);
  const suivi = conforme();
  mkdirSync(join(suivi.back, 'docs', 'demandes', 'ABCDE-1'), { recursive: true });
  writeFileSync(join(suivi.back, 'docs', 'demandes', 'ABCDE-1', 'us.md'), '# US\n');
  git(suivi.back, 'add', '-A');
  git(suivi.back, 'commit', '-q', '-m', 'ancienne installation');
  cas.push(['un dépôt de l\'application qui suit un fichier des systèmes', suivi.p, /le dépôt de l'application « back » suit ou porte 1 fichier des systèmes, dont docs\/demandes\/ABCDE-1\/us\.md/]);
  return cas;
}

/** Les fichiers d'un dossier, hors de .git, chemins relatifs, triés. */
const fichiers = (dossier) => (existsSync(dossier) ? readdirSync(dossier, { recursive: true, withFileTypes: true }).filter((x) => x.isFile()).map((x) => join(x.parentPath ?? x.path, x.name).slice(dossier.length + 1).replace(/\\/g, '/')).filter((f) => !f.startsWith('.git/')).sort() : []);

test('D12.INV-3 : chaque outil du générateur qui écrit s\'arrête sans rien écrire hors d\'un dépôt de tickets conforme : hors de Git, avec un dépôt distant, sans depots.json, ou avec un dépôt de l\'application qui suit un fichier des systèmes', () => {
  const retour = { type: 'retour', noeud: CLE, auteur: 'ticket-abcde-3620', nature: 'ratification', objet: `arbre ${CLE}`, decision: 'ratifié', par: DEV, contenu: 'ratifié' };
  const entree = { profondeur: 'macro', nature: 'hors-arbre', motif: 'essai', cible: 'generateur', sens: 'descente', resume: 'essai', preuve: { type: 'arbre', ref: CLE } };
  for (const [nom, p, ecart] of nonConformes()) {
    const avant = fichiers(p);
    const dossier = join(p, 'docs', 'demandes', CLE);
    // Le champ, et ce qui y dépose : la garde de l'arbre, au lancement de chaque nœud comme avant une action.
    const d = deposer(dossier, retour, { contexte: CONTEXTE, date: '2026-12-11T09:00:00Z' });
    assert.match(d.erreurs[0], new RegExp(`^dépôt de tickets non conforme : .*${ecart.source}`), `${nom} : champ`);
    assert.match(d.erreurs.at(-1), /rien n'est déposé \(generateur-skill-ticket:D12\.INV-3\)/);
    assert.match(verifier(dossier, { contexte: CONTEXTE }).ecarts[0], ecart, `${nom} : vérification de la garde`);
    const c = confronter(dossier, { contexte: CONTEXTE, noeud: CLE, actions: [{ sorte: 'commande', valeur: 'docker ps' }], date: '2026-12-11T09:00:00Z' });
    assert.deepStrictEqual(c.resultats, [], `${nom} : rien n'est confronté`);
    const sortie = [];
    assert.equal(garde(['verifier', dossier, '--rattachement', FICHIER_RATTACHEMENT], () => {}, (l) => sortie.push(l)), 1);
    assert.match(sortie[0], /^acceptable non conforme : dépôt de tickets : /, nom);
    // L'apprentissage, l'export, la vue écrite et l'installateur.
    assert.match(noter(CLE, [entree], { demandes: join(p, 'docs', 'demandes'), date: '2026-12-11T09:00:00Z' }).erreurs[0], ecart, `${nom} : relevé`);
    const x = exporter({ projet: p, sel: 'a'.repeat(64) });
    assert.match(x.erreurs[0], ecart, `${nom} : export`);
    mkdirSync(dossier, { recursive: true });
    const vue = noeud([join(OUTILS, 'vue.mjs'), 'generer', dossier, '--rattachement', FICHIER_RATTACHEMENT]);
    assert.equal(vue.status, 1, `${nom} : vue`);
    assert.match(vue.stderr, /^REFUS {2}dépôt de tickets non conforme : /m);
    const installe = noeud([join(OUTILS, 'installer-arbre.mjs'), 'installer', TRANSMISSIONS, '--workspace', p]);
    assert.equal(installe.status, 1, `${nom} : installation`);
    assert.match(installe.stderr, /rien n'est installé : l'arbre s'installe dans le dépôt de tickets, où Gemini CLI se lance \(generateur-skill-ticket:D12\.INV-3\)/);
    assert.deepStrictEqual(fichiers(p), avant, `${nom} : rien n'est écrit`);
  }
});

test('D12.INV-1, D12.INV-2 : la garde de l\'arbre refuse d\'écrire dans un dépôt de l\'application ce qui n\'est pas le livrable, et toute commande git remote, sans dérogation ; le livrable et le dépôt de tickets restent ouverts', () => {
  const { dossier } = conforme();
  const v = verifier(dossier, { contexte: CONTEXTE });
  assert.deepStrictEqual(v.ecarts, []);
  // Les entrées de la méthode du dépôt de tickets, en tête du bloc ; le projet n'en déclare aucune à lui.
  assert.deepStrictEqual(v.bloc.entrees.argumentsInterdits[0], { argument: 'remote', programme: 'git', regle: 'generateur-skill-ticket:D12.INV-2' });
  assert.deepStrictEqual(v.bloc.entrees.ecrituresInterdites[0], { lieu: 'application-hors-livrable', regle: 'generateur-skill-ticket:D12.INV-1' });
  const ecriture = (valeur) => ({ sorte: 'ecriture', valeur });
  const commande = (valeur) => ({ sorte: 'commande', valeur });
  const r = confronter(dossier, {
    contexte: CONTEXTE,
    noeud: `${CLE}-1.2`,
    date: '2026-12-11T09:00:00Z',
    actions: [
      ecriture('../tickets-back/src/main/java/fr/exemple/commande/CommandeResumeDto.java'),
      ecriture(`docs/demandes/${CLE}/${CLE}-1.2/analyse.md`),
      ecriture(`../tickets-back/docs/demandes/${CLE}/${CLE}-1.2/analyse.md`),
      ecriture('../tickets-front/.gemini/settings.json'),
      ecriture('../tickets-front/GEMINI.md'),
      commande('git remote add origin https://forge.exemple.invalid/equipe/tickets.git'),
      commande('git -C ../tickets-back remote -v'),
      commande('git commit -m "ABCDE-3620 S02 : [É3-API] feat(spring): vue résumée"'),
    ],
  });
  assert.deepStrictEqual(r.resultats, [
    null,
    null,
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['generateur-skill-ticket:D12.INV-1'] },
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['generateur-skill-ticket:D12.INV-1'] },
    { garde: 'ecriture', objet: 'application-hors-livrable', regles: ['generateur-skill-ticket:D12.INV-1'] },
    { garde: 'commandes', objet: 'remote', regles: ['generateur-skill-ticket:D12.INV-2'] },
    { garde: 'commandes', objet: 'remote', regles: ['generateur-skill-ticket:D12.INV-2'] },
    null,
  ]);
  const champ = lireChamp(dossier).enregistrements;
  assert.equal(champ.length, 5, 'un refus au champ par action refusée');
  // Une règle du dépôt de tickets ne se déroge pas ; le faux refus reste possible.
  assert.match(repondre(dossier, { contexte: CONTEXTE, vise: 1, decision: 'deroger', nom: DEV, motif: 'essai', date: '2026-12-11T09:05:00Z' }).erreur, /^NON_DEROGEABLE : le refus n° 1 cite generateur-skill-ticket:D12\.INV-1/);
  assert.match(repondre(dossier, { contexte: CONTEXTE, vise: 4, decision: 'deroger', nom: DEV, motif: 'essai', date: '2026-12-11T09:05:00Z' }).erreur, /^NON_DEROGEABLE : le refus n° 4 cite generateur-skill-ticket:D12\.INV-2/);
  assert.equal(repondre(dossier, { contexte: CONTEXTE, vise: 4, decision: 'faux-refus', nom: DEV, motif: 'lecture seule', date: '2026-12-11T09:06:00Z' }).depose.nature, 'faux-refus');
  // La ligne de commande ne compte, en entrées du projet, que les siennes.
  const sortie = [];
  assert.equal(garde(['verifier', dossier, '--rattachement', FICHIER_RATTACHEMENT], (l) => sortie.push(l), () => {}), 0);
  assert.match(sortie[0], /, 0 entrée du projet, /);
});

test('D12.INV-1 : la génération n\'écrit rien dans un dépôt de l\'application : son dossier de sortie, dans l\'un de ceux que nomme le dépôt de tickets de l\'arbre, est refusé', () => {
  const { p, back } = conforme();
  const arbre = join(p, 'docs', 'demandes', CLE, 'arbre');
  cpSync(join(EXEMPLES, 'ABCDE-3620'), arbre, { recursive: true });
  for (const sortie of [join(back, 'skills'), join(back, 'src', 'skills'), back]) {
    assert.match(sortieDansUneApplication(arbre, sortie), /dans le dépôt de l'application « back » : la génération n'y écrit rien ; prends un dossier de travail hors des dépôts de l'application \(generateur-skill-ticket:D12\.INV-1\)$/, sortie);
  }
  const avant = fichiers(back);
  const refus = generer({ arbre, sortie: join(back, 'skills') });
  assert.equal(refus.erreurs.length, 1);
  assert.match(refus.erreurs[0], /dans le dépôt de l'application « back »/);
  assert.deepStrictEqual(fichiers(back), avant, 'rien n\'est écrit dans le dépôt de l\'application');
  const cli = noeud([join(OUTILS, 'generer.mjs'), 'generer', arbre, '--sortie', join(back, 'skills')]);
  assert.equal(cli.status, 1);
  assert.match(cli.stderr, /^ÉCHEC {2}dossier de sortie .* dans le dépôt de l'application « back »/m);
  // Un dossier de travail hors des dépôts de l'application, ou un arbre hors d'un dépôt de tickets : rien à refuser.
  assert.equal(sortieDansUneApplication(arbre, join(temporaire('travail-'), 'skills')), null);
  assert.equal(sortieDansUneApplication(join(EXEMPLES, 'ABCDE-3620'), join(back, 'skills')), null);
});

test('D12 : un arbre installé avant 1.9.0 dans un dépôt de l\'application ne se réinstalle pas, ses copies n\'étant plus celles du générateur, et s\'y retire sans rien écrire', () => {
  // L'arbre de 1.8.3 : chaque transmission intègre, chaque skill produit par le générateur 1.8.3.
  const ancienArbre = readdirSync(TRANSMISSIONS_1_8_3).sort();
  assert.equal(ancienArbre.length, 5);
  for (const f of ancienArbre) {
    const manifeste = JSON.parse(relire(lireTexte(join(TRANSMISSIONS_1_8_3, f))).fichiers.find((x) => x.rel === 'manifest.json').contenu);
    assert.equal(manifeste.ticket.genere_par.version, '1.8.3', f);
  }
  // La copie que l'installateur garde dans le dépôt de l'application est, octet pour octet, l'ensemble des transmissions
  // qu'il a installées : depuis le dépôt de tickets, celles du vrai arbre de 1.8.3 sont refusées, --forcer compris, ses
  // outils n'étant plus ceux du générateur, et rien n'est écrit.
  const application = depotGit(join(temporaire('d12-reprise-'), 'application'));
  const { projet: tickets } = depotDeTickets(join(dirname(application), 'tickets'));
  for (const forcer of [[], ['--forcer']]) {
    const installe = noeud([join(OUTILS, 'installer-arbre.mjs'), 'installer', TRANSMISSIONS_1_8_3, '--workspace', tickets, ...forcer]);
    assert.equal(installe.status, 1, `installer ${forcer.join(' ')}`);
    assert.match(installe.stderr, /: différent de specs\/generateur-skill-ticket\/outils\/[a-z-]+\.mjs, copie altérée/);
    assert.equal(existsSync(join(tickets, '.gemini')), false, 'rien d\'écrit dans le dépôt de tickets');
  }
  // Une installation antérieure, telle que la laissait l'installateur dans le dépôt de l'application : skills, agents,
  // commandes, relevé et copie des transmissions, avec leurs lignes d'exclusion.
  const ancien = depotDeTickets(join(temporaire('d12-ancien-'), 'tickets')).projet;
  assert.equal(noeud([join(OUTILS, 'installer-arbre.mjs'), 'installer', TRANSMISSIONS, '--workspace', ancien]).status, 0);
  cpSync(join(ancien, '.gemini'), join(application, '.gemini'), { recursive: true });
  // Dans le dépôt de l'application, le retrait qui archiverait est refusé ; sans archive, il ne fait qu'enlever.
  const archive = noeud([join(OUTILS, 'installer-arbre.mjs'), 'retirer', CLE, '--workspace', application]);
  assert.equal(archive.status, 1);
  assert.match(archive.stderr, /rien n'est retiré ; hors du dépôt de tickets, retirer --sans-archive enlève l'arbre sans rien écrire/);
  const retrait = noeud([join(OUTILS, 'installer-arbre.mjs'), 'retirer', CLE, '--sans-archive', '--workspace', application]);
  assert.equal(retrait.status, 0, retrait.stderr);
  assert.deepStrictEqual(fichiers(application), [], 'plus rien de l\'arbre dans le dépôt de l\'application');
  assert.equal(existsSync(join(application, 'docs')), false, 'aucune archive dans le dépôt de l\'application');
  assert.equal(execFileSync('git', ['status', '--porcelain'], { cwd: application, encoding: 'utf8' }), '');
});
