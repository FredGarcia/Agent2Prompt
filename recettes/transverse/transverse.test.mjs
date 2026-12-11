// Recette transverse du dépôt de tickets (jalon J2d). Sur un poste d'épreuve, une application en deux dépôts, le
// back et le front, que décrit le projet résolu du générateur, ABCDE-3620 : l'orchestrateur crée son dépôt de
// tickets ; le générateur y installe l'arbre, et sa clôture s'y rejoue, chaque commit dans son dépôt ; la démo de
// scenario-playwright s'y prépare, sans navigateur ; le pilote de sonarqube y travaille, en recette simulée ;
// l'orchestrateur y remet son propre kit, sur un autre ticket ; chaque système y exporte, sous un seul sel ;
// l'observatoire l'inscrit, lui et non un dépôt de l'application. À chaque étape, les dépôts de l'application n'ont
// reçu que le livrable : aucun fichier des systèmes, un état propre, rien de poussé.
//
// Les étapes de scenario-playwright et de sonarqube lisent leurs skills matérialisés depuis leurs transmissions,
// dans RECETTE_SCENARIO_PLAYWRIGHT et RECETTE_SONARQUBE, que prépare `node recettes/transverse/preparer.mjs
// <dossier>` ; sans eux, ces deux étapes sont sautées, et le workflow de la recette refuse tout saut.
// Lancer : node --test recettes/transverse/transverse.test.mjs

import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CHAMPS, CONTEXTE, rejouer } from '../../specs/generateur-skill-ticket/tests/champ-scenarios.mjs';
import { EXEMPLE, HISTORIQUE, messageDe } from '../../specs/generateur-skill-ticket/tests/depot-resolution.mjs';
import { releverDemo, verifierChamp } from '../../specs/generateur-skill-ticket/outils/champ.mjs';
import { confronter, declarer, produire, valider } from '../../specs/generateur-skill-ticket/outils/acceptable.mjs';
import { ecartsDesKitsAuContrat } from '../../specs/generateur-skill-ticket/outils/verifier-kits.mjs';
import { exporter as exporterGenerateur } from '../../specs/generateur-skill-ticket/outils/observation.mjs';
import { exporter as exporterOrchestrateur } from '../../specs/orchestrateur-c7e/outils/observation.mjs';
import { CHEMINS_DES_SYSTEMES } from '../../specs/orchestrateur-c7e/outils/depots.mjs';
import { exporter as exporterBinome } from '../../specs/observatoire/outils/export-binome.mjs';
import { MAGASIN, essayerInscription, inscrire, ligneDesInstances, relever, resumerInstances } from '../../specs/observatoire/outils/observatoire.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const DEPOT = resolve(ICI, '..', '..');
const SPECS = join(DEPOT, 'specs');
const OUTILS = {
  depotTickets: join(SPECS, 'orchestrateur-c7e', 'outils', 'depot-tickets.mjs'),
  kit: join(SPECS, 'orchestrateur-c7e', 'outils', 'kit.mjs'),
  generer: join(SPECS, 'generateur-skill-ticket', 'outils', 'generer.mjs'),
  installer: join(SPECS, 'generateur-skill-ticket', 'outils', 'installer-arbre.mjs'),
};
const CLE = HISTORIQUE.cle;
const BRANCHE = HISTORIQUE.branche;
const ARBRE = join(SPECS, 'generateur-skill-ticket', 'exemples', CLE);
const TRANSMISSIONS = join(SPECS, 'generateur-skill-ticket', 'exemples', `${CLE}-skills`, 'transmissions');
const APPLICATION = ['back', 'front'];
const DEMANDE = `docs/demandes/${CLE}`;
const SCENARIO_PLAYWRIGHT = process.env.RECETTE_SCENARIO_PLAYWRIGHT || null;
const SONARQUBE = process.env.RECETTE_SONARQUBE || null;
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const exemple = (depot, rel) => readFileSync(join(EXEMPLE, depot, ...rel.split('/')));

// Le poste d'épreuve : les dépôts côte à côte, leurs forges, et un dossier de travail hors d'eux.
const RACINE = realpathSync.native(mkdtempSync(join(tmpdir(), 'recette-transverse-')));
const POSTE = join(RACINE, 'poste');
const TICKETS = join(POSTE, 'tickets');
const dossierDe = (depot) => join(POSTE, depot);
const forgeDe = (depot) => join(RACINE, 'forge', `${depot}.git`);
const TRAVAIL = join(RACINE, 'travail');
after(() => rmSync(RACINE, { recursive: true, force: true }));

// Git du poste d'épreuve, pour la recette et pour chaque outil qu'elle lance : sans configuration de la machine,
// avec l'auteur et le format de l'historique du projet résolu, pour en retrouver les commits à l'empreinte près.
const CONFIGURATION = join(RACINE, 'gitconfig');
writeFileSync(CONFIGURATION, '[core]\n\tautocrlf = false\n[commit]\n\tgpgsign = false\n[init]\n\tdefaultBranch = main\n');
Object.assign(process.env, {
  GIT_CONFIG_NOSYSTEM: '1',
  GIT_CONFIG_GLOBAL: CONFIGURATION,
  GIT_AUTHOR_NAME: HISTORIQUE.auteur.nom,
  GIT_AUTHOR_EMAIL: HISTORIQUE.auteur.courriel,
  GIT_COMMITTER_NAME: HISTORIQUE.auteur.nom,
  GIT_COMMITTER_EMAIL: HISTORIQUE.auteur.courriel,
});
const git = (dossier, args, { date, entree } = {}) => execFileSync('git', ['-c', 'core.quotepath=false', ...args], {
  cwd: dossier,
  encoding: 'utf8',
  input: entree,
  env: date ? { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } : process.env,
  stdio: ['pipe', 'pipe', 'pipe'],
}).trim();
const noeud = (args, cwd = DEPOT) => spawnSync(process.execPath, args, { cwd, encoding: 'utf8', env: { ...process.env, SKILL_TICKET_GEMINI: '' } });

/** Applique des commits de l'historique du projet résolu, chacun dans son dépôt, avec ses fichiers, sa date et son message. */
function appliquer(commits) {
  for (const c of commits) {
    const d = dossierDe(c.depot);
    if (!c.branche && git(d, ['symbolic-ref', '--short', 'HEAD']) !== BRANCHE) git(d, ['checkout', '-q', '-b', BRANCHE]);
    for (const f of c.fichiers) {
      mkdirSync(dirname(join(d, ...f.split('/'))), { recursive: true });
      writeFileSync(join(d, ...f.split('/')), exemple(c.depot, f));
    }
    git(d, ['add', '--', ...c.fichiers]);
    git(d, ['commit', '-q', '-F', '-'], { date: c.date, entree: messageDe(c) });
  }
}

/** Les commits attendus de chaque dépôt de l'application, branche par branche, au fil des étapes. */
const ATTENDUS = new Map(APPLICATION.map((d) => [d, new Map()]));
const empreintes = (d, ref) => git(dossierDe(d), ['rev-list', '--reverse', ref]).split('\n').filter(Boolean);
const duSysteme = (chemin) => CHEMINS_DES_SYSTEMES.some((s) => chemin === s || chemin.startsWith(`${s}/`)) || /^(?:\.gemini|\.skills)(?:\/|$)|^GEMINI\.md$|^\.geminiignore$/.test(chemin);

/**
 * L'intégrité des dépôts de l'application : leurs branches et leurs commits, ceux que l'étape attend ; à aucun
 * commit, aucun fichier des systèmes ; un état propre, rien d'autre dans l'arbre de travail ; rien de poussé, la
 * forge à sa base ; et un dépôt de tickets sans dépôt distant.
 */
function integrite(etape) {
  for (const d of APPLICATION) {
    const dossier = dossierDe(d);
    const branches = git(dossier, ['for-each-ref', '--format=%(refname:short)', 'refs/heads']).split('\n').filter(Boolean).sort();
    assert.deepStrictEqual(branches, [...ATTENDUS.get(d).keys()].sort(), `${etape} : branches de ${d}`);
    for (const [branche, commits] of ATTENDUS.get(d)) assert.deepStrictEqual(empreintes(d, branche), commits, `${etape} : commits de ${d}, ${branche}`);
    assert.equal(git(dossier, ['status', '--porcelain', '--untracked-files=all', '--ignored']), '', `${etape} : ${d}, état propre, rien d'ignoré ni de non suivi`);
    const suivis = git(dossier, ['log', '--all', '--name-only', '--format=']).split('\n').filter(Boolean);
    assert.deepStrictEqual(suivis.filter(duSysteme), [], `${etape} : aucun fichier des systèmes dans l'historique de ${d}`);
    assert.equal(existsSync(join(git(dossier, ['rev-parse', '--absolute-git-dir']), 'agent2prompt')), false, `${etape} : aucun sel dans ${d}`);
    assert.equal(execFileSync('git', ['--git-dir', forgeDe(d), 'rev-parse', 'main'], { encoding: 'utf8' }).trim(), ATTENDUS.get(d).get('main').at(-1), `${etape} : rien de poussé à la forge de ${d}`);
  }
  if (existsSync(join(TICKETS, '.git'))) assert.equal(git(TICKETS, ['remote']), '', `${etape} : le dépôt de tickets n'a aucun dépôt distant`);
}

/** Les fichiers d'un dossier, hors de .git, chemins relatifs, avec leur contenu. */
function inventaire(dossier) {
  const m = new Map();
  for (const x of readdirSync(dossier, { recursive: true, withFileTypes: true })) {
    if (!x.isFile()) continue;
    const chemin = join(x.parentPath ?? x.path, x.name);
    const rel = relative(dossier, chemin).split('\\').join('/');
    if (!rel.startsWith('.git/')) m.set(rel, readFileSync(chemin).toString('base64'));
  }
  return m;
}
const changes = (avant, apres) => [...new Set([...avant.keys(), ...apres.keys()])].filter((f) => avant.get(f) !== apres.get(f)).sort();

// Les dépôts du projet résolu : ceux de l'historique, et ce que nomme sa remise.
const REMISE = JSON.parse(lire(join(EXEMPLE, 'tickets', DEMANDE, 'kits', 'remise-agent2test.json')));
const DEPOTS_DU_TICKET = CHAMPS.resolution.depots;
const AVANT_LE_REFUS = DEPOTS_DU_TICKET.findIndex((d) => d.type === 'refus');
const DATES = DEPOTS_DU_TICKET.slice(AVANT_LE_REFUS).map((d) => d.date);
const DEV = 'Développeur d\'exemple';
const KITS_AU_CONTRAT = ['dev-001-back', 'dev-002-front', 'demo-001'].flatMap((k) => [`kits/${k}.json`, `kits/${k}.patch`]);
const etat = { kits: {} };

test('1. l\'orchestrateur crée le dépôt de tickets de l\'application, à côté de son back et de son front, qui ne reçoivent rien', () => {
  // Le back et le front à leur commit de base, chacun avec sa forge, où leur branche principale est poussée.
  for (const d of APPLICATION) {
    mkdirSync(dossierDe(d), { recursive: true });
    git(dossierDe(d), ['init', '-q']);
    git(dossierDe(d), ['symbolic-ref', 'HEAD', `refs/heads/${HISTORIQUE.base}`]);
  }
  appliquer(HISTORIQUE.commits.filter((c) => c.branche && c.depot !== 'tickets'));
  for (const d of APPLICATION) {
    mkdirSync(dirname(forgeDe(d)), { recursive: true });
    execFileSync('git', ['init', '-q', '--bare', forgeDe(d)]);
    git(dossierDe(d), ['remote', 'add', 'origin', forgeDe(d)]);
    git(dossierDe(d), ['push', '-q', 'origin', HISTORIQUE.base]);
    ATTENDUS.get(d).set('main', empreintes(d, 'main'));
  }
  integrite('avant le dépôt de tickets');
  // Depuis le dossier du dépôt de tickets, une fois pour l'application, comme le dit le mode d'emploi.
  mkdirSync(TICKETS, { recursive: true });
  const creation = noeud([OUTILS.depotTickets, 'creer', '--application', 'back=../back', '--application', 'front=../front'], TICKETS);
  assert.equal(creation.status, 0, creation.stderr);
  assert.match(creation.stdout, /rien n'est commité, et aucun dépôt de l'application n'est modifié ; le dépôt de tickets ne reçoit aucun dépôt distant/);
  const verification = noeud([OUTILS.depotTickets, 'verifier'], TICKETS);
  assert.equal(verification.status, 0, verification.stderr);
  // Ce qu'il nomme est ce que nomme le projet résolu ; Gemini CLI y voit les dépôts de l'application.
  assert.deepStrictEqual(JSON.parse(lire(join(TICKETS, 'docs', 'c7e', 'depots.json'))), JSON.parse(lire(join(EXEMPLE, 'tickets', 'docs', 'c7e', 'depots.json'))));
  const inclus = JSON.parse(lire(join(TICKETS, '.gemini', 'settings.json'))).context.includeDirectories;
  assert.deepStrictEqual(inclus.map((x) => realpathSync.native(x)), APPLICATION.map((d) => realpathSync.native(dossierDe(d))));
  integrite('dépôt de tickets créé');
});

test('2. le générateur produit l\'arbre hors des dépôts de l\'application et l\'installe dans le dépôt de tickets ; sa sortie dans le back est refusée', () => {
  // L'arbre dans le dossier de sa clé, au dépôt de tickets, comme le laisse la qualification.
  cpSync(ARBRE, join(TICKETS, DEMANDE, 'arbre'), { recursive: true });
  const refus = noeud([OUTILS.generer, 'generer', join(TICKETS, DEMANDE, 'arbre'), '--sortie', join(dossierDe('back'), 'skills')]);
  assert.equal(refus.status, 1);
  assert.match(refus.stderr, /dans le dépôt de l'application « back » : la génération n'y écrit rien ; prends un dossier de travail hors des dépôts de l'application \(generateur-skill-ticket:D12\.INV-1\)/);
  integrite('génération refusée dans le back');
  const generation = noeud([OUTILS.generer, 'generer', join(TICKETS, DEMANDE, 'arbre'), '--sortie', join(TRAVAIL, 'skills')]);
  assert.equal(generation.status, 0, generation.stderr);
  // Les transmissions produites depuis le dépôt de tickets sont celles que versionne le dépôt Agent2Prompt.
  const produites = readdirSync(join(TRAVAIL, 'skills', 'transmissions')).sort();
  assert.deepStrictEqual(produites, readdirSync(TRANSMISSIONS).sort());
  for (const f of produites) assert.equal(lire(join(TRAVAIL, 'skills', 'transmissions', f)), lire(join(TRANSMISSIONS, f)), f);
  const installation = noeud([OUTILS.installer, 'installer', join(TRAVAIL, 'skills', 'transmissions'), '--workspace', TICKETS]);
  assert.equal(installation.status, 0, installation.stderr);
  assert.ok(existsSync(join(TICKETS, '.gemini', 'skills', 'ticket-abcde-3620', 'outils', 'depots.mjs')), 'la garde du dépôt de tickets, dans le skill racine');
  integrite('arbre installé');
});

test('3. sur la branche du ticket, chaque commit va à son dépôt, et la clôture se rejoue : un kit dev par dépôt de l\'application et le kit démo, à l\'octet près ceux du projet résolu', () => {
  // La base du dépôt de tickets, celle du projet résolu : son docs/c7e/depots.json dit ce que creer a écrit.
  git(TICKETS, ['symbolic-ref', 'HEAD', `refs/heads/${HISTORIQUE.base}`]);
  cpSync(join(EXEMPLE, 'tickets', DEMANDE), join(TICKETS, DEMANDE), { recursive: true });
  for (const f of ['champ.jsonl', 'champ.tete', ...KITS_AU_CONTRAT, 'kits/demo/comparaison.json']) rmSync(join(TICKETS, DEMANDE, ...f.split('/')));
  appliquer(HISTORIQUE.commits.filter((c) => c.branche && c.depot === 'tickets'));
  appliquer(HISTORIQUE.commits.filter((c) => !c.branche));
  for (const d of APPLICATION) ATTENDUS.get(d).set(BRANCHE, empreintes(d, BRANCHE));
  // Les têtes sont celles que nomme la remise du projet résolu, au dépôt de tickets comme dans chaque dépôt de l'application.
  assert.equal(git(TICKETS, ['rev-parse', 'HEAD']), REMISE.tickets.commit);
  for (const d of REMISE.depots) assert.equal(git(dossierDe(d.nom), ['rev-parse', 'HEAD']), d.commit, d.nom);
  integrite('commits du ticket');
  // Le champ des feuilles, puis la clôture de la racine.
  rejouer(CHAMPS.resolution, TICKETS, AVANT_LE_REFUS);
  const dossier = join(TICKETS, DEMANDE);
  const ctx = { contexte: CONTEXTE };
  const lancement = confronter(dossier, { ...ctx, noeud: CLE, actions: [{ sorte: 'commande', valeur: './mvnw -f back/pom.xml spring-boot:run -Dspring-boot.run.profiles=demo' }], date: DATES[0] });
  assert.deepStrictEqual(lancement.resultats, [{ garde: 'commandes', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] }], 'la démo ne démarre que par un kit');
  etat.kits.back = produire(dossier, { ...ctx, environnement: 'dev', depot: 'back', date: DATES[1] });
  etat.kits.front = produire(dossier, { ...ctx, environnement: 'dev', depot: 'front', date: DATES[2] });
  etat.kits.demo = produire(dossier, { ...ctx, environnement: 'demo', date: DATES[3] });
  for (const f of KITS_AU_CONTRAT) assert.ok(readFileSync(join(dossier, ...f.split('/'))).equals(exemple('tickets', `${DEMANDE}/${f}`)), `${f}, à l'octet près`);
  assert.deepStrictEqual(ecartsDesKitsAuContrat(dossier), []);
  for (const [k, r] of [
    [4, valider(dossier, { ...ctx, kit: etat.kits.back.kit, nom: DEV, date: DATES[4] })],
    [5, valider(dossier, { ...ctx, kit: etat.kits.front.kit, nom: DEV, date: DATES[5] })],
    [6, valider(dossier, { ...ctx, kit: etat.kits.demo.kit, nom: DEV, date: DATES[6] })],
    [7, declarer(dossier, { ...ctx, kit: etat.kits.back.kit, resultat: 'applique', nom: DEV, date: DATES[7] })],
    [8, declarer(dossier, { ...ctx, kit: etat.kits.front.kit, resultat: 'applique', nom: DEV, date: DATES[8] })],
    [9, declarer(dossier, { ...ctx, kit: etat.kits.demo.kit, resultat: 'applique', nom: DEV, date: DATES[9] })],
  ]) assert.equal(r.erreur, undefined, `étape ${k}`);
  integrite('kits remis, validés et appliqués');
});

test('4. la démo de scenario-playwright se prépare depuis le dépôt de tickets, sans navigateur : preparer importe le parcours, comparer écrit sa page, decrire refuse un scénario sans image de l\'objectif ; rien ne s\'écrit hors de kits/demo', { skip: SCENARIO_PLAYWRIGHT ? false : 'RECETTE_SCENARIO_PLAYWRIGHT absent : node recettes/transverse/preparer.mjs <dossier>' }, () => {
  const demo = (...args) => noeud([join(SCENARIO_PLAYWRIGHT, 'scripts', 'demo.mjs'), ...args], TICKETS);
  const avant = inventaire(TICKETS);
  const preparation = demo('preparer', DEMANDE, '--adresse', 'http://localhost:4200');
  assert.equal(preparation.status, 0, preparation.stderr + preparation.stdout);
  const parcours = lire(join(TICKETS, DEMANDE, 'kits', 'demo', 'parcours.md')).match(/ABCDE-3620-S\d+/g);
  const textes = readdirSync(join(TICKETS, DEMANDE, 'kits', 'demo', 'scenarios')).filter((f) => f.endsWith('.scenario')).sort();
  assert.deepStrictEqual(textes, [...new Set(parcours)].sort().map((s) => `${s}.scenario`), 'un texte de départ par scénario du parcours');
  // La comparaison, telle que la campagne la laisse ; comparer en écrit la page.
  writeFileSync(join(TICKETS, DEMANDE, 'kits', 'demo', 'comparaison.json'), exemple('tickets', `${DEMANDE}/kits/demo/comparaison.json`));
  const page = demo('comparer', DEMANDE);
  assert.equal(page.status, 0, page.stderr + page.stdout);
  assert.ok(existsSync(join(TICKETS, DEMANDE, 'kits', 'demo', 'comparaison.html')));
  const description = demo('decrire', DEMANDE, '--scenario', 'ABCDE-3620-S05', '--description', 'Rien à comparer.');
  assert.equal(description.status, 1, 'un scénario sans image de l\'objectif se juge par son jeu');
  const apres = inventaire(TICKETS);
  assert.deepStrictEqual(changes(avant, apres).filter((f) => !f.startsWith(`${DEMANDE}/kits/demo/`)), [], 'rien hors de kits/demo/');
  integrite('démo préparée');
});

test('5. la démo se relève au champ, puis le kit démo se défait ; le champ est celui du projet résolu, et le contrôle des kits du skill racine installé conclut à la remise agent2test.remise/2 conforme', () => {
  const dossier = join(TICKETS, DEMANDE);
  const comparaison = join(dossier, 'kits', 'demo', 'comparaison.json');
  if (!existsSync(comparaison)) writeFileSync(comparaison, exemple('tickets', `${DEMANDE}/kits/demo/comparaison.json`));
  assert.deepStrictEqual(releverDemo(dossier, { noeud: CLE, auteur: 'ticket-abcde-3620', contexte: CONTEXTE, date: DATES[10] }).erreurs, []);
  assert.equal(declarer(dossier, { contexte: CONTEXTE, kit: etat.kits.demo.kit, resultat: 'retour-arriere', nom: DEV, date: DATES.at(-1) }).erreur, undefined);
  assert.equal(lire(join(dossier, 'champ.jsonl')), lire(join(EXEMPLE, 'tickets', DEMANDE, 'champ.jsonl')), 'le champ rejoué est celui du projet résolu');
  assert.deepStrictEqual(verifierChamp(dossier, CONTEXTE), []);
  // Les outils du skill racine, tels qu'installés, avec leur copie de la garde du dépôt de tickets.
  const racine = join('.gemini', 'skills', 'ticket-abcde-3620', 'outils');
  const garde = noeud([join(racine, 'acceptable.mjs'), 'verifier', DEMANDE, '--rattachement', join(racine, 'rattachement.json')], TICKETS);
  assert.equal(garde.status, 0, garde.stderr + garde.stdout);
  const kits = noeud([join(racine, 'verifier-kits.mjs'), DEMANDE, '--rattachement', join(racine, 'rattachement.json'), '--depot'], TICKETS);
  assert.equal(kits.status, 0, kits.stderr + kits.stdout);
  assert.match(kits.stdout, /commits et branches vérifiés dans leurs dépôts/);
  assert.match(kits.stdout, /remise agent2test\.remise\/2 conforme/);
  integrite('démo relevée, kit démo défait');
});

test('6. le pilote de sonarqube, en recette simulée, travaille dans le dépôt de tickets : le périmètre et le dossier de relecture du back y vont, et le back reste tel quel', { skip: SONARQUBE ? false : 'RECETTE_SONARQUBE absent : node recettes/transverse/preparer.mjs <dossier>' }, async () => {
  const JETON = 'squ_jeton-de-recette-transverse-0123456789';
  // Un faux SonarQube local, qui ne rend que les profils et les règles du projet.
  const serveur = createServer((req, res) => {
    const url = new URL(req.url, 'http://local');
    const json = (code, o) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)); };
    if (req.headers.authorization !== `Bearer ${JETON}`) return json(401, { errors: [{ msg: 'non authentifié' }] });
    if (url.pathname === '/api/qualityprofiles/search') return json(200, { profiles: [{ key: 'AYprof-java', name: 'Acme way', language: 'java', rulesUpdatedAt: '2026-12-01T08:00:00+0000' }] });
    if (url.pathname === '/api/rules/search') return json(200, { total: 1, rules: Number(url.searchParams.get('p')) > 1 ? [] : [{ key: 'java:S1481', name: 'Variable locale inutilisée', lang: 'java' }] });
    return json(404, { errors: [{ msg: 'inconnu' }] });
  });
  await new Promise((ok) => serveur.listen(0, '127.0.0.1', ok));
  try {
    const { Pilote } = await import(pathToFileURL(join(SONARQUBE, 'outils', 'pilote-sonar.mjs')).href);
    const travail = join(TICKETS, DEMANDE, 'sonar');
    const pilote = new Pilote({ racine: dossierDe('back'), travail, env: { ...process.env, SONAR_HOST_URL: `http://127.0.0.1:${serveur.address().port}`, SONAR_TOKEN: JETON } });
    const perimetre = await pilote.calculerPerimetre(HISTORIQUE.base);
    assert.equal(perimetre.head, REMISE.depots.find((d) => d.nom === 'back').commit);
    assert.ok(perimetre.fichiers.length > 0);
    assert.deepStrictEqual(perimetre.nonCommite, []);
    const relecture = await pilote.dossierRelecture('abcde-back');
    assert.equal(relecture.regles, 1);
    assert.equal(dirname(resolve(dossierDe('back'), relecture.fichier)), travail, 'le dossier de relecture, au dépôt de tickets');
    assert.deepStrictEqual(readdirSync(travail).sort(), ['perimetre.diff', `regles-AYprof-java.json`, `relecture-${perimetre.head.slice(0, 8)}.md`]);
  } finally {
    serveur.close();
  }
  integrite('pilote Sonar');
});

test('7. l\'orchestrateur remet son propre kit dev, sur un autre ticket du back, dans le même dépôt de tickets ; le patch ne porte que le livrable', () => {
  const back = dossierDe('back');
  git(back, ['checkout', '-q', '-b', 'feature/ABCDE-3700', HISTORIQUE.base]);
  mkdirSync(join(back, 'src', 'main', 'java', 'fr', 'exemple', 'commande'), { recursive: true });
  writeFileSync(join(back, 'src', 'main', 'java', 'fr', 'exemple', 'commande', 'Relance.java'), 'package fr.exemple.commande;\n\npublic record Relance(long commande) {}\n');
  git(back, ['add', '-A']);
  git(back, ['commit', '-q', '-m', 'ABCDE-3700 : [É2-API] feat(spring): relance d\'une commande'], { date: '2026-12-11T10:00:00Z' });
  ATTENDUS.get('back').set('feature/ABCDE-3700', empreintes('back', 'feature/ABCDE-3700'));
  const kit = noeud([OUTILS.kit, 'kit', '--ticket', 'ABCDE-3700', '--depot', 'back'], TICKETS);
  assert.equal(kit.status, 0, kit.stderr + kit.stdout);
  assert.match(kit.stdout, /^kit remis : docs\/demandes\/ABCDE-3700\/kits\/dev-001-back\.json, patch [0-9a-f]{12}…, 1 fichier\(s\) confronté\(s\)/);
  const patch = lire(join(TICKETS, 'docs', 'demandes', 'ABCDE-3700', 'kits', 'dev-001-back.patch'));
  assert.match(patch, /^diff --git a\/src\/main\/java\/fr\/exemple\/commande\/Relance\.java/m);
  assert.doesNotMatch(patch, /docs\/demandes\/|docs\/c7e\//);
  // Les kits de l'arbre et celui de l'orchestrateur, chacun dans le dossier de sa clé.
  assert.ok(existsSync(join(TICKETS, DEMANDE, 'kits', 'dev-001-back.json')));
  git(back, ['checkout', '-q', BRANCHE]);
  // Au dépôt de tickets, la branche de chaque ticket rejoint celle de l'intégration, où l'export se lance : celle de
  // l'arbre, puis celle du ticket de l'orchestrateur, qui y commite son registre des kits et son kit.
  git(TICKETS, ['checkout', '-q', HISTORIQUE.base]);
  git(TICKETS, ['merge', '-q', '--no-ff', '-m', `Fusion de ${BRANCHE}`, BRANCHE], { date: '2026-12-11T12:00:00Z' });
  git(TICKETS, ['checkout', '-q', '-b', 'feature/ABCDE-3700']);
  git(TICKETS, ['add', '--', 'docs/c7e/registre-kits.md', 'docs/demandes/ABCDE-3700/kits']);
  git(TICKETS, ['commit', '-q', '-m', 'ABCDE-3700 : [É6-C7E] docs(c7e): kit dev remis'], { date: '2026-12-11T12:01:00Z' });
  git(TICKETS, ['checkout', '-q', HISTORIQUE.base]);
  git(TICKETS, ['merge', '-q', '--no-ff', '-m', 'Fusion de feature/ABCDE-3700', 'feature/ABCDE-3700'], { date: '2026-12-11T12:02:00Z' });
  integrite('kit de l\'orchestrateur');
});

test('8. chaque système exporte dans le dépôt de tickets, sous un seul sel, une seule instance : l\'orchestrateur, le générateur et le binôme ; rien ne sort du dépôt de tickets', () => {
  // Les sources du binôme, qu'Agent2Dev et Agent2Test laissent au dépôt de tickets.
  const sources = join(TICKETS, DEMANDE, 'travail');
  mkdirSync(sources, { recursive: true });
  const refus = [{ n: 41, date: '2026-12-11T11:00:00Z', garde: 'commandes', objet: 'docker', regles: ['SA2.INV-1'], reponse: { decision: 'faux-refus', role: 'developpeur', n: 42, date: '2026-12-11T11:02:00Z' } }];
  const livrable = join(sources, 'livrable.json');
  writeFileSync(livrable, `${JSON.stringify({
    format: 'agent2dev.livrable/1',
    demande: { cle: CLE, titre: 'Vue résumée des commandes', source: 'e'.repeat(64) },
    versions: { specification: '1.6.0', skill: 'agent-tdd-jira 1.4.0', transmission: 'f'.repeat(64), referentiel: 'R-1', constitution: 'c'.repeat(64) },
    autorisations: { ecritureCode: true, moteurExterne: false },
    arbre: { mode: 'normal', branche: BRANCHE, commitDepart: ATTENDUS.get('back').get('main').at(-1) },
    scenarios: [],
    productions: [],
    acceptable: { socle: 'socle-acceptable', version: '1.2.0', refus },
  }, null, 2)}\n`);
  const journal = join(sources, 'journal-de-tests.json');
  writeFileSync(journal, `${JSON.stringify({
    format: 'agent2test.journal-de-tests/1',
    campagne: 'C-20261211-001',
    demande: { cle: CLE, texte: 'Vue résumée des commandes' },
    versions: { specification: '1.7.2', plan: 'P-1', referentiel: 'R-1', constitution: 'c'.repeat(64), sources: [], application: { commit: REMISE.depots[0].commit, fichiersModifies: [] } },
    matrice: [],
    scenarios: [],
    decisions: [],
    desaccords: [],
    acceptable: { socle: 'socle-acceptable', version: '1.2.0', refus: [{ n: 7, date: '2026-12-11T11:30:00Z', garde: 'perimetre', objet: 'deployer', regles: ['SA1.INV-1'], reponse: null }] },
  }, null, 2)}\n`);
  const exports = [
    ['générateur', exporterGenerateur({ projet: TICKETS })],
    ['orchestrateur', exporterOrchestrateur({ projet: TICKETS })],
    ['binôme', exporterBinome({ projet: TICKETS, fichiers: [livrable, journal] })],
  ];
  for (const [systeme, r] of exports) assert.deepStrictEqual(r.erreurs, [], systeme);
  const commun = git(TICKETS, ['rev-parse', '--path-format=absolute', '--git-common-dir']);
  assert.deepStrictEqual(readdirSync(join(commun, 'agent2prompt')), ['sel'], 'un seul sel, au répertoire Git commun du dépôt de tickets');
  const journaux = ['observations.jsonl', 'observations-orchestrateur-c7e.jsonl', 'observations-agent2dev.jsonl', 'observations-agent2test.jsonl'];
  const instances = new Set();
  for (const j of journaux) {
    const lignes = lire(join(TICKETS, 'docs', 'c7e', j)).trim().split('\n').map((l) => JSON.parse(l));
    assert.ok(lignes.length > 0, j);
    for (const e of lignes) instances.add(e.instance);
  }
  assert.equal(instances.size, 1, 'une seule instance, celle du dépôt de tickets');
  integrite('exports');
});

test('9. l\'observatoire inscrit le dépôt de tickets, et non un dépôt de l\'application ; il y relève les quatre systèmes d\'une même instance', () => {
  const lieux = { magasin: join(RACINE, 'magasin', MAGASIN) };
  for (const d of APPLICATION) assert.match(inscrire(dossierDe(d), lieux).erreurs.at(-1), /l'observatoire n'inscrit que le dépôt de tickets d'une application \(observatoire:D15\.INV-2\)$/, d);
  assert.equal(existsSync(lieux.magasin), false, 'rien n\'est écrit pour un dépôt de l\'application');
  const essai = essayerInscription(TICKETS, lieux);
  assert.deepStrictEqual(essai.erreurs, []);
  assert.deepStrictEqual(essai.journaux.flatMap((j) => j.systemes.map((s) => s.nom)).sort(), ['agent2dev', 'agent2test', 'generateur-skill-ticket', 'orchestrateur-c7e']);
  assert.deepStrictEqual(inscrire(TICKETS, lieux).erreurs, []);
  const releve = relever(lieux);
  assert.deepStrictEqual(releve.erreurs, []);
  const r = resumerInstances(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  const ligne = ligneDesInstances(r.resume, '2026-12-11');
  assert.match(ligne, /^- Instances lues \(magasin du poste, le 2026-12-11\) : 1 instance, \d+ enveloppes, dont aucune écartée ; instances par système : agent2dev 1, agent2test 1, generateur-skill-ticket 1, orchestrateur-c7e 1 ;/);
  integrite('inscription');
});

test('10. au terme de la chaîne, les dépôts de l\'application n\'ont reçu que le livrable : les commits des tickets, sur leurs branches, rien d\'autre, rien de poussé', () => {
  integrite('fin de la chaîne');
  // Tout ce qu'écrivent les systèmes est au dépôt de tickets : documents, champ, kits, démo, relecture, journaux.
  for (const rel of [`${DEMANDE}/champ.jsonl`, `${DEMANDE}/kits/dev-001-back.json`, `${DEMANDE}/kits/dev-002-front.json`, `${DEMANDE}/kits/demo-001.json`, 'docs/demandes/ABCDE-3700/kits/dev-001-back.json', 'docs/c7e/observations.jsonl', 'docs/c7e/observations-agent2dev.jsonl']) {
    assert.ok(existsSync(join(TICKETS, ...rel.split('/'))), rel);
  }
  assert.deepStrictEqual(git(dossierDe('front'), ['for-each-ref', '--format=%(refname:short)', 'refs/heads']).split('\n').sort(), [BRANCHE, HISTORIQUE.base].sort());
});
