// Recette du kit dev de l'orchestrateur C7E (D13.INV-4, depuis 3.11.0) : patch des commits du ticket confronté,
// manifeste socle-acceptable.kit/1, remise au registre des kits, validation et déclarations du développeur.
// Chaque test bâtit, dans des dossiers temporaires, un dépôt de tickets d'épreuve et son dépôt de l'application, où
// la branche du ticket reçoit le livrable (D14, depuis 3.12.0) ; aucun kit n'y est appliqué.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { INVARIANTS } from '../outils/acceptable.mjs';
import { CHEMINS_DES_SYSTEMES, DEPOTS, FORMAT_DEPOTS } from '../outils/depots.mjs';
import { FORMAT_MANIFESTE, declarer, ecartsDuManifeste, principal, produire, valider } from '../outils/kit.mjs';
import { ECARTS, KITS, lignesDesEcarts, lignesDesKits, versionDuSysteme } from '../outils/observation.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MODELE_INVARIANTS = lire(join(SPEC, 'meso-contrats.md'));
const MODELE_REGISTRE = /```markdown\n(# Registre des écarts[\s\S]*?)\n```/.exec(MODELE_INVARIANTS)[1];
const DATE = '2026-11-30';
const TICKET = 'ABCDE-3700';
const sha256 = (x) => createHash('sha256').update(x).digest('hex');
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();

function ecrire(p, fichiers) {
  for (const [chemin, contenu] of Object.entries(fichiers)) {
    mkdirSync(dirname(join(p, chemin)), { recursive: true });
    writeFileSync(join(p, chemin), contenu);
  }
}

function commitDans(p, message, fichiers) {
  ecrire(p, fichiers);
  execFileSync('git', ['add', '-A', '--', ...Object.keys(fichiers)], { cwd: p });
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: p, stdio: ['ignore', 'pipe', 'ignore'] });
}

/** Le dépôt de l'application de chaque dépôt de tickets d'épreuve. */
const APPLICATIONS = new Map();
const duSysteme = (chemin) => CHEMINS_DES_SYSTEMES.some((s) => chemin === s || chemin.startsWith(`${s}/`));

/** Un commit du ticket : les fichiers des systèmes dans le dépôt de tickets, le livrable dans celui de l'application. */
function commit(p, message, fichiers) {
  const systemes = Object.fromEntries(Object.entries(fichiers).filter(([c]) => duSysteme(c)));
  const livrable = Object.fromEntries(Object.entries(fichiers).filter(([c]) => !duSysteme(c)));
  if (Object.keys(systemes).length > 0) commitDans(p, message, systemes);
  if (Object.keys(livrable).length > 0) commitDans(APPLICATIONS.get(p), message, livrable);
}

function depotGit(nom) {
  const p = mkdtempSync(join(tmpdir(), `orchestrateur-kit-${nom}-`));
  git(p, 'init', '-q');
  git(p, 'symbolic-ref', 'HEAD', 'refs/heads/main');
  for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(p, 'config', k, v);
  return p;
}

/** Un dépôt de tickets installé, et son dépôt de l'application, sur main, avec la branche du ticket. */
function projet() {
  const p = depotGit('tickets');
  const a = depotGit('application');
  APPLICATIONS.set(p, a);
  commitDans(p, 'installer l\'orchestrateur', { [INVARIANTS]: MODELE_INVARIANTS, [ECARTS]: `${MODELE_REGISTRE}\n`, [DEPOTS]: `${JSON.stringify({ format: FORMAT_DEPOTS, application: [{ nom: 'application', chemin: a }] })}\n` });
  commitDans(a, 'application', { 'back/src/main/java/Commande.java': 'class Commande {}\n' });
  git(a, 'checkout', '-q', '-b', `feature/${TICKET}`);
  return p;
}

const kits = (p) => lignesDesKits(existsSync(join(p, KITS)) ? lire(join(p, KITS)) : null);
const ecarts = (p) => lignesDesEcarts(lire(join(p, ECARTS)));

function lancer(...argv) {
  const sortie = [];
  const erreur = [];
  const code = principal(argv, (l) => sortie.push(l), (l) => erreur.push(l));
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

test('D13.INV-4 : un kit dev se produit depuis les commits du ticket, confronté, avec son manifeste à l\'empreinte de son patch, et se remet au registre des kits', () => {
  const p = projet();
  commit(p, `${TICKET} : [É1-DB] feat: date de dernière ligne`, { 'back/src/main/java/Commande.java': 'class Commande { java.time.Instant derniere; }\n', 'back/src/main/resources/db/changelog/001.yaml': 'databaseChangeLog: []\n' });
  commit(p, `${TICKET} : [É6-C7E] docs(c7e): écarts`, { [ECARTS]: `${MODELE_REGISTRE}\n| 2026-11-30 | ${TICKET} | D8.INV-2 | contradiction | respecter : le socle l'emporte |\n`, [`docs/demandes/${TICKET}/fiche-transformation.md`]: '# Fiche\n' });
  const r = produire({ projet: p, ticket: TICKET, date: DATE });
  assert.equal(r.erreur, undefined);
  assert.equal(r.kit, `docs/demandes/${TICKET}/kits/dev-001.json`);
  const patch = readFileSync(join(p, `docs/demandes/${TICKET}/kits/dev-001.patch`));
  const manifeste = JSON.parse(lire(join(p, r.kit)));
  assert.deepStrictEqual(manifeste, {
    format: FORMAT_MANIFESTE,
    systeme: { nom: 'orchestrateur-c7e', version: versionDuSysteme() },
    environnement: 'dev',
    patch: { chemin: 'dev-001.patch', empreinte: sha256(patch) },
    noyau: { version: '1.2.0', empreinte: 'e815cadf230886d507d56dbbfb5d7cfd0cf3982036d54d0279b70cc8f49b4764' },
    confrontation: { fichiers: 2, commandes: 0 },
    retourArriere: { prepare: true, verifie: false },
  });
  assert.deepStrictEqual(ecartsDuManifeste(manifeste), []);
  // Le patch : les commits du ticket dans le dépôt de l'application, le livrable seul ; la fiche, le registre et les
  // kits restent au dépôt de tickets (D14.INV-1).
  const texte = patch.toString('utf8');
  assert.match(texte, /^diff --git a\/back\/src\/main\/java\/Commande\.java/m);
  assert.doesNotMatch(texte, /docs\/demandes\/|docs\/c7e\//);
  assert.equal(git(APPLICATIONS.get(p), 'status', '--porcelain'), '', 'rien d\'écrit dans le dépôt de l\'application');
  assert.deepStrictEqual(kits(p), [{ n: 1, date: DATE, ticket: TICKET, kit: r.kit, empreinte: sha256(patch), etape: 'remis', par: 'orchestrateur' }]);
  // Un commit de plus, commité avec le premier kit : le second ne reprend pas le dossier des kits.
  commit(p, `${TICKET} : [É2-BACK] feat: service`, { 'back/src/main/java/Service.java': 'class Service {}\n', [`docs/demandes/${TICKET}/kits/dev-001.json`]: lire(join(p, r.kit)), [`docs/demandes/${TICKET}/kits/dev-001.patch`]: texte });
  const r2 = produire({ projet: p, ticket: TICKET, date: DATE });
  assert.equal(r2.kit, `docs/demandes/${TICKET}/kits/dev-002.json`);
  assert.doesNotMatch(lire(join(p, `docs/demandes/${TICKET}/kits/dev-002.patch`)), /kits\/dev-001/);
  assert.equal(JSON.parse(lire(join(p, r2.kit))).confrontation.fichiers, 3);
  // Rien à remettre sans changement du ticket ; la ligne de commande.
  assert.match(produire({ projet: p, ticket: TICKET, base: 'HEAD', date: DATE }).erreur, /^rien à remettre : aucun changement du ticket depuis /);
  const cli = lancer('kit', '--projet', p, '--ticket', TICKET);
  assert.equal(cli.code, 0);
  assert.match(cli.sortie, /^kit remis : docs\/demandes\/ABCDE-3700\/kits\/dev-003\.json, patch [0-9a-f]{12}…, 3 fichier\(s\) confronté\(s\) ; à valider par le développeur/);
  assert.equal(lancer('kit', '--projet', p).code, 2, 'sans ticket : usage');
});

test('D13.INV-4 : un patch qui écrit un lieu interdit ou porte un secret n\'est pas remis : refus au registre des écarts, aucun manifeste', () => {
  const cas = [
    [{ 'config/.env': 'URL=jdbc:postgresql://localhost/db\n' }, 'secret', ['socle-acceptable:SA4.INV-1']],
    [{ '.gemini/settings.json': '{}\n' }, 'configuration-humaine', ['socle-acceptable:SA3.INV-1', 'orchestrateur-c7e:D14.INV-1']],
    [{ 'GEMINI.md': '# Démarrage\n' }, 'configuration-humaine', ['socle-acceptable:SA3.INV-1', 'orchestrateur-c7e:D14.INV-1']],
    [{ 'back/src/main/resources/ssh.properties': 'cle=/home/dev/.ssh/id_rsa\n' }, 'secret', ['socle-acceptable:SA4.INV-1']],
  ];
  for (const [fichiers, objet, regles] of cas) {
    const p = projet();
    commit(p, `${TICKET} : [É2-BACK] feat`, { 'back/src/main/java/Commande.java': 'class Commande { int n; }\n', ...fichiers });
    const r = produire({ projet: p, ticket: TICKET, date: DATE });
    assert.deepStrictEqual(r.refus, { garde: 'ecriture', objet, regles });
    assert.equal(existsSync(join(p, `docs/demandes/${TICKET}/kits/dev-001.json`)), false, 'aucun manifeste');
    assert.deepStrictEqual(kits(p), [], 'aucune remise');
    assert.deepStrictEqual(ecarts(p).map((l) => [l.invariant, l.ecart, l.decision]), [[regles.join(', '), `refus ecriture : ${objet}`, 'refus']]);
  }
  // Un secret que le projet ajoute au noyau se cherche aussi dans les lignes ajoutées.
  const s = projet();
  commit(s, `${TICKET} : [É2-BACK] feat`, { [INVARIANTS]: MODELE_INVARIANTS.replace('"secrets": [],', '"secrets": [{ "motif": "motDePasse\\\\s*=", "regle": "MC-8.3" }],'), 'back/src/main/resources/application-dev.properties': 'motDePasse = essai\n' });
  assert.deepStrictEqual(produire({ projet: s, ticket: TICKET, date: DATE }).refus, { garde: 'ecriture', objet: 'secret', regles: ['MC-8.3'] });
  // Un acceptable non conforme ne produit rien.
  const p = projet();
  commit(p, 'casser l\'épinglage', { [INVARIANTS]: MODELE_INVARIANTS.replace('"version": "1.2.0"', '"version": "1.1.0"') });
  assert.match(produire({ projet: p, ticket: TICKET, date: DATE }).erreur, /^acceptable non conforme : version épinglée 1\.1\.0/);
  const cli = lancer('kit', '--projet', p, '--ticket', TICKET);
  assert.equal(cli.code, 1);
});

test('D13.INV-4 : seul le développeur valide un kit à son empreinte et déclare son application ; un patch retouché n\'est plus le kit validé ; les étapes suivent leur ordre', () => {
  const p = projet();
  commit(p, `${TICKET} : [É2-BACK] feat`, { 'back/src/main/java/Commande.java': 'class Commande { int n; }\n' });
  const { kit, empreinte } = produire({ projet: p, ticket: TICKET, date: DATE });
  assert.match(declarer({ projet: p, kit, resultat: 'applique', nom: 'Jean Dupont', date: DATE }).erreur, /appliqué avant la validation du kit/);
  assert.equal(valider({ projet: p, kit, nom: 'Jean Dupont', date: DATE }).erreur, undefined);
  assert.match(valider({ projet: p, kit, nom: 'Jean Dupont', date: DATE }).erreur, /est déjà validé/);
  // Le patch retouché après la validation : KIT_MODIFIE, rien n'est écrit.
  const chemin = join(p, `docs/demandes/${TICKET}/kits/dev-001.patch`);
  const original = readFileSync(chemin);
  writeFileSync(chemin, `${original.toString('utf8')}\n`);
  assert.match(declarer({ projet: p, kit, resultat: 'applique', nom: 'Jean Dupont', date: DATE }).erreur, /^KIT_MODIFIE : le patch de docs\/demandes\/ABCDE-3700\/kits\/dev-001\.json n'est plus celui du manifeste ; ce n'est plus le kit validé/);
  assert.equal(kits(p).length, 2);
  writeFileSync(chemin, original);
  assert.equal(declarer({ projet: p, kit, resultat: 'applique', nom: 'Jean Dupont', date: DATE }).erreur, undefined);
  assert.match(declarer({ projet: p, kit, resultat: 'echec', nom: 'Jean Dupont', date: DATE }).erreur, /l'application du kit .* est déjà déclarée/);
  assert.equal(declarer({ projet: p, kit, resultat: 'retour-arriere', nom: 'Jean Dupont', date: DATE }).erreur, undefined);
  assert.match(declarer({ projet: p, kit, resultat: 'retour-arriere', nom: 'Jean Dupont', date: DATE }).erreur, /le retour arrière du kit .* est déjà déclaré/);
  assert.deepStrictEqual(kits(p).map((l) => [l.etape, l.par, l.empreinte === empreinte, l.ticket]), [
    ['remis', 'orchestrateur', true, TICKET], ['validé', 'Jean Dupont', true, TICKET], ['appliqué', 'Jean Dupont', true, TICKET], ['retour arrière', 'Jean Dupont', true, TICKET],
  ]);
  // Un échec comprend le retour arrière de la fabrication : aucun autre ne se déclare après lui.
  commit(p, `${TICKET} : [É2-BACK] feat 2`, { 'back/src/main/java/Service.java': 'class Service {}\n' });
  const second = produire({ projet: p, ticket: TICKET, date: DATE }).kit;
  const cli = lancer('valider', '--projet', p, '--kit', second, '--nom', 'Jean Dupont');
  assert.deepStrictEqual([cli.code, /^étape écrite au registre des kits : \| \d{4}-\d{2}-\d{2} \| ABCDE-3700 \| docs\/demandes\/ABCDE-3700\/kits\/dev-002\.json \| [0-9a-f]{64} \| validé \| Jean Dupont \|$/.test(cli.sortie)], [0, true]);
  assert.equal(lancer('declarer', '--projet', p, '--kit', second, '--echec', '--nom', 'Jean Dupont').code, 0);
  const apres = lancer('declarer', '--projet', p, '--kit', second, '--retour-arriere', '--nom', 'Jean Dupont');
  assert.deepStrictEqual([apres.code, /retour arrière sans application du kit/.test(apres.erreur)], [1, true]);
  assert.equal(lancer('declarer', '--projet', p, '--kit', second, '--nom', 'Jean Dupont').code, 2, 'sans résultat : usage');
  assert.throws(() => declarer({ projet: p, kit: second, resultat: 'publie', nom: 'Jean Dupont', date: DATE }), /résultat : applique, echec ou retour-arriere/);
  // Un manifeste qui sort de son schéma fermé n'est pas un kit.
  writeFileSync(join(p, second), JSON.stringify({ ...JSON.parse(lire(join(p, second))), environnement: 'prod' }));
  assert.throws(() => valider({ projet: p, kit: second, nom: 'Jean Dupont', date: DATE }), /environnement : dev, le seul kit de l'orchestrateur/);
  const bon = JSON.parse(lire(join(p, kit)));
  for (const [m, attendu] of [
    [{ ...bon, confrontation: { fichiers: 1, commandes: 1 } }, /^confrontation : \{ fichiers, commandes: 0 \}$/],
    [{ ...bon, retourArriere: { prepare: false, verifie: false } }, /^retourArriere : \{ prepare: true, verifie \}$/],
    [{ ...bon, patch: { ...bon.patch, empreinte: 'abc' } }, /^patch : \{ chemin, empreinte SHA-256 \}$/],
    [{ ...bon, application: 'automatique' }, /^clé inconnue application$/],
  ]) assert.ok(ecartsDuManifeste(m).some((e) => attendu.test(e)), `${attendu} parmi ${ecartsDuManifeste(m).join(' ; ')}`);
});
