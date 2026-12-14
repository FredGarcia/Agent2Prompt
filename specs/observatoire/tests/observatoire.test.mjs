// Recette de l'observatoire (observatoire 1.8.0, D1 à D6, D8 à D14), sur des instances d'épreuve dont les journaux
// sont produits par l'export du générateur de skills de ticket : A, le champ de l'arbre d'exemple ABCDE-3620
// et un registre d'apprentissage dont une proposition, qui vise le générateur, est retenue ; B et C, des
// champs écrits pour l'épreuve ; pour la confrontation entre systèmes, par l'export de l'orchestrateur C7E,
// depuis un registre des écarts commité dans ces projets ; et, pour la confrontation de l'acceptable, par
// l'export du binôme, depuis des livrables d'Agent2Dev et des journaux de tests d'Agent2Test écrits pour
// l'épreuve, avec leurs refus et, pour la confrontation des kits et des signaux, leurs kits et leurs points de
// validation ; et, pour l'examen indépendant, des propositions et des examens écrits pour l'épreuve ; pour le
// dépôt observé, un historique d'épreuve de pull requests et de consignations, avec son CHANGELOG ; pour les
// campagnes, des campagnes de mesure closes exportées par l'orchestrateur, et des verdicts écrits pour l'épreuve. Le magasin
// et le dépôt d'épreuve sont temporaires : la recette n'écrit ni dans le répertoire Git commun du clone, ni dans
// ses propositions, ni dans ses examens.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { clore, decider, noter, proposer as proposerAuRegistre } from '../../generateur-skill-ticket/outils/apprentissage.mjs';
import { FORMAT, canonique as canoniqueChamp } from '../../generateur-skill-ticket/outils/champ.mjs';
import { exporter } from '../../generateur-skill-ticket/outils/observation.mjs';
import { exporter as exporterOrchestrateur } from '../../orchestrateur-c7e/outils/observation.mjs';
import { FORMAT_CAMPAGNE, FORMAT_EVALUATION as FORMAT_EVAL, empreinteDuPlan, mesurer, texteDuResultat } from '../../orchestrateur-c7e/outils/campagne.mjs';
import { exporter as exporterBinome } from '../outils/export-binome.mjs';
import { texteDirect } from '../outils/releve-ci.mjs';
import {
  BILAN, CI, EXAMENS, FORMAT_CI, MAGASIN, PROPOSITIONS, SEUIL_ENVELOPPES, ajouterExportCi, canonique, confronter, controlerBilan, controlerComptesDesPlans, controlerContrat, controlerEnveloppe, controlerExamen,
  controlerInstancesLues, controlerLigneDesInstances, essayerInscription, ligneDesInstances, resumerInstances,
  controlerExportCi, controlerProposition, controlerRatifications, ecrireExportCi, empreinteDesRegles, etat, importerCi, inscrire, ligneDesComptes, lireContrat, lireExamens,
  lireExportCi, lirePropositions, magasinParDefaut, observerDepot, pointsHorsPlan, principal, proposer, relever, repertoireGitCommun, sha256, suivre, valeursJson, verifier,
  PLAFOND, controlerPlafonds, controlerPullRequest, lignesRelisibles, certifierCascades, controlerCascades, versionsNommees,
} from '../outils/observatoire.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..', '..', '..');
const EXEMPLE = join(RACINE, 'specs', 'generateur-skill-ticket', 'exemples', 'ABCDE-3620-champ', 'docs', 'demandes', 'ABCDE-3620');
const JOURNAL = join('docs', 'c7e', 'observations.jsonl');
const SELS = { A: 'a'.repeat(64), B: 'b'.repeat(64), C: 'c'.repeat(64), D: 'd'.repeat(64), E: 'e'.repeat(64) };
const PREFIXE = Object.fromEntries(Object.entries(SELS).map(([k, sel]) => [k, sha256(sel).slice(0, 8)]));
const PAR = 'Développeur d\'exemple';
const RESUME = 'commit hors du plan, chez le client Dupont';
const ORCHESTRATEUR = join(RACINE, 'specs', 'orchestrateur-c7e');
const DEPART = /Registre de départ[\s\S]*?```json\n([\s\S]*?)\n```/.exec(readFileSync(join(ORCHESTRATEUR, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n'))[1];
const MODELE = /```markdown\n(# Registre des écarts[\s\S]*?)\n```/.exec(readFileSync(join(ORCHESTRATEUR, 'meso-contrats.md'), 'utf8').replace(/\r\n/g, '\n'))[1];
const JOURNAL_ORCHESTRATEUR = 'docs/c7e/observations-orchestrateur-c7e.jsonl';
// Version courante de l'orchestrateur, celle qu'exporte son outil, et une version publiée plus tard, pour une ratification.
const VERSION_ORCHESTRATEUR = JSON.parse(readFileSync(join(ORCHESTRATEUR, 'manifest.json'), 'utf8')).version;
const VERSION_JAVA = JSON.parse(readFileSync(join(RACINE, 'specs', 'java', 'manifest.json'), 'utf8')).version;
const ORCHESTRATEUR_SUIVANT = VERSION_ORCHESTRATEUR.replace(/^(\d+)\.(\d+)\.\d+$/, (_, a, b) => `${a}.${Number(b) + 1}.0`);
// Le désaccord du champ de l'arbre d'exemple, que champ.mjs inscrit au registre des écarts, décidé par le développeur.
const DESACCORD = ['2026-11-05', 'ABCDE-3620', 'désaccord entre nœuds (D6.INV-3)', 'la date-heure reçue par le canal des lignes arrive sans fuseau', 'respecter : le canal porte le fuseau'];
const AUTRE_DESACCORD = ['2026-11-06', 'ABCDE-3621', 'D6.INV-3', 'deux nœuds contraires sur le contrat de pagination', 'respecter : un seul contrat'];
// Versions courantes du binôme et du socle de l'acceptable, celles des livrables d'épreuve et des propositions.
const versionDe = (nom) => JSON.parse(readFileSync(join(RACINE, 'specs', nom, 'manifest.json'), 'utf8')).version;
const [VERSION_A2D, VERSION_A2T, VERSION_SA] = ['agent2dev', 'agent2test', 'socle-acceptable'].map(versionDe);
const suivante = (version) => version.replace(/^(\d+)\.(\d+)\.\d+$/, (_, a, b) => `${a}.${Number(b) + 1}.0`);

const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const sansCR = (texte) => texte.replace(/\r\n/g, '\n');
const memeChemin = (a, b) => {
  const forme = (c) => (process.platform === 'win32' ? realpathSync.native(c).toLowerCase() : realpathSync.native(c));
  return forme(a) === forme(b);
};
const temporaire = (nom) => mkdtempSync(join(tmpdir(), `observatoire-${nom}-`));

/** Ajoute au champ du ticket `cle` des enregistrements chaînés, avec sa tête, comme les écrit champ.mjs. */
function ajouterAuChamp(p, cle, ...partiels) {
  const dossier = join(p, 'docs', 'demandes', cle);
  mkdirSync(dossier, { recursive: true });
  const chemin = join(dossier, 'champ.jsonl');
  for (const partiel of partiels) {
    const lignes = existsSync(chemin) ? sansCR(readFileSync(chemin, 'utf8')).split('\n').filter(Boolean) : [];
    const n = lignes.length + 1;
    const ligne = JSON.stringify(canoniqueChamp({ n, noeud: cle, auteur: `ticket-${cle.toLowerCase()}`, precedent: n > 1 ? sha256(lignes.at(-1)) : null, ...partiel }));
    appendFileSync(chemin, `${ligne}\n`);
    writeFileSync(join(dossier, 'champ.tete'), `${JSON.stringify({ format: FORMAT, n, empreinte: sha256(ligne) })}\n`);
  }
}

/** Une action sur une ancre, puis la correction du développeur sous un motif : deux enregistrements. */
const corrige = (date, ancre, motif, n) => [
  { date, type: 'action', nature: 'realisation', ancre, resume: 'réalisation du nœud' },
  { date, type: 'retour', nature: 'correction', par: PAR, contenu: 'Corrigé à la main, chez le client Dupont', vise: n, motif },
];
const conformes = (debut, k, cle) => Array.from({ length: k }, (_, i) => ({
  date: new Date(Date.parse(debut) + i * 60_000).toISOString().replace('.000Z', 'Z'), type: 'observation', ordre: 1, verdict: 'conforme',
  preuve: { nature: 'test', ref: `back/src/test/java/fr/client/${cle}Test${i}.java` }, ancre: { type: 'critere', ref: `${cle}-${i}:C1` },
}));

/**
 * Fait du projet d'une instance un dépôt de tickets : un dépôt Git, et docs/c7e/depots.json, qui nomme son dépôt de
 * l'application, côte à côte avec lui. Depuis l'orchestrateur 3.12.0 et le générateur 1.9.0, leurs outils qui
 * écrivent ne travaillent que dans un dépôt de tickets (orchestrateur-c7e, D14.INV-3 ; generateur-skill-ticket, D12.INV-3).
 */
function depotDeTickets(p) {
  if (!existsSync(join(p, '.git'))) {
    git(p, 'init', '-q');
    for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(p, 'config', k, v);
  }
  if (!existsSync(join(p, 'docs', 'c7e', 'depots.json'))) {
    mkdirSync(join(p, 'docs', 'c7e'), { recursive: true });
    const application = `${p}-application`;
    mkdirSync(application, { recursive: true });
    if (!existsSync(join(application, '.git'))) git(application, 'init', '-q');
    writeFileSync(join(p, 'docs', 'c7e', 'depots.json'), `${JSON.stringify({ format: 'orchestrateur-c7e.depots/1', application: [{ nom: 'application', chemin: relative(p, application).split(sep).join('/') }] }, null, 2)}\n`);
  }
}

function projet(nom, { exemple = false } = {}) {
  const p = temporaire(`projet-${nom}`);
  mkdirSync(join(p, 'docs', 'demandes'), { recursive: true });
  if (exemple) cpSync(EXEMPLE, join(p, 'docs', 'demandes', 'ABCDE-3620'), { recursive: true });
  depotDeTickets(p);
  return p;
}

function exporterInstance(p, nom, version = '1.3.0') {
  const r = exporter({ projet: p, sel: SELS[nom], version });
  assert.deepStrictEqual(r.erreurs, [], `export de l'instance ${nom}`);
  return r;
}

/** Registre d'apprentissage : deux tickets relèvent le même commit hors du plan, cible le générateur ; la proposition est décidée. */
function registre(p, decision = 'retenue') {
  const demandes = join(p, 'docs', 'demandes');
  const chemin = join(p, 'docs', 'c7e', 'registre-apprentissage.jsonl');
  const date = '2026-11-06T10:00:00Z';
  const entree = (cle) => ({ profondeur: 'micro', nature: 'commit-hors-plan', motif: 'commit-hors-plan-back', cible: 'generateur', sens: 'remontee', resume: RESUME, preuve: { type: 'commit', ref: `0a1b2c3d-${cle}` } });
  for (const cle of ['ABCDE-4100', 'ABCDE-4200']) {
    assert.deepStrictEqual(noter(cle, [entree(cle)], { demandes, date }).erreurs, []);
    assert.deepStrictEqual(clore(cle, { demandes, registre: chemin, date }).erreurs, []);
  }
  assert.equal(proposerAuRegistre({ registre: chemin, date }).nouvelles.length, 1);
  assert.deepStrictEqual(decider(3, { decision, par: PAR, raison: 'le plan de commits oublie le back', registre: chemin, date }).erreurs, []);
}

/** Les instances d'épreuve. A : exemple ABCDE-3620 et registre ; B : requete-native ; C : pagination-curseur. */
const INSTANCES = {
  A: (version) => {
    const p = projet('A', { exemple: true });
    registre(p);
    exporterInstance(p, 'A', version);
    return p;
  },
  B: (version) => {
    const p = projet('B');
    ajouterAuChamp(p, 'FGHIJ-100', ...corrige('2026-11-10T09:00:00Z', { type: 'scenario', ref: 'FGHIJ-100-S01' }, 'requete-native', 1), ...corrige('2026-11-10T10:00:00Z', { type: 'scenario', ref: 'FGHIJ-100-S02' }, 'requete-native', 3));
    exporterInstance(p, 'B', version);
    return p;
  },
  C: (version) => {
    const p = projet('C');
    ajouterAuChamp(p, 'KLMNO-7', ...corrige('2026-11-12T09:00:00Z', { type: 'fichier', ref: 'front/src/app/liste/pagination.ts' }, 'pagination-curseur', 1));
    exporterInstance(p, 'C', version);
    return p;
  },
};

/** Dépôt d'épreuve : les manifestes des systèmes, celui du générateur à la version courante voulue. */
function depot({ courante = '1.3.0' } = {}) {
  const d = temporaire('depot');
  const manifeste = JSON.parse(readFileSync(join(RACINE, 'specs', 'generateur-skill-ticket', 'manifest.json'), 'utf8'));
  const anciennes = ['1.0.0', '1.1.0', '1.1.1', '1.2.0', '1.3.0'].filter((v) => v !== courante);
  mkdirSync(join(d, 'specs', 'generateur-skill-ticket'), { recursive: true });
  writeFileSync(join(d, 'specs', 'generateur-skill-ticket', 'manifest.json'), JSON.stringify({ ...manifeste, version: courante, previousVersions: anciennes.map((version) => ({ version, file: `archives/SKILL-v${version}.md` })) }));
  for (const nom of ['orchestrateur-c7e', 'socle-observation', 'java', 'agent2dev', 'agent2test', 'socle-acceptable']) {
    for (const f of ['manifest.json', 'SKILL.md']) cpSync(join(RACINE, 'specs', nom, f), join(d, 'specs', nom, f));
  }
  // Le socle back-front, connu du dépôt d'épreuve, sans son point d'entrée : ses invariants n'y sont pas définis.
  cpSync(join(RACINE, 'specs', 'socle-back-front', 'manifest.json'), join(d, 'specs', 'socle-back-front', 'manifest.json'));
  return d;
}

/**
 * Les registres de l'orchestrateur dans le projet, qui devient un dépôt Git, et un dépôt de tickets : le registre des
 * concepts, celui de départ par défaut, et le registre des écarts, avec ses lignes ; commités, puis exportés avec le
 * sel de l'instance `nom`. Rappelé, il commite les registres donnés et exporte ce qui est nouveau.
 */
function orchestrateur(p, nom, lignes, { concepts = `${DEPART}\n`, date = '2026-11-20 09:00:00' } = {}) {
  // Depuis l'orchestrateur 3.12.0, son export ne travaille que dans un dépôt de tickets : le projet de l'instance en est un.
  depotDeTickets(p);
  writeFileSync(join(p, 'docs', 'c7e', 'concepts.json'), concepts);
  writeFileSync(join(p, 'docs', 'c7e', 'registre-ecarts.md'), `${MODELE}\n${lignes.map((l) => `| ${l.join(' | ')} |`).join('\n')}\n`);
  git(p, 'add', '--', 'docs/c7e/concepts.json', 'docs/c7e/registre-ecarts.md', 'docs/c7e/depots.json');
  execFileSync('git', ['commit', '-q', '--allow-empty', '-F', '-'], { cwd: p, input: 'Registres de l\'orchestrateur', env: { ...process.env, GIT_AUTHOR_DATE: `${date} +0000`, GIT_COMMITTER_DATE: `${date} +0000` }, stdio: ['pipe', 'pipe', 'ignore'] });
  const r = exporterOrchestrateur({ projet: p, sel: SELS[nom] });
  assert.deepStrictEqual(r.erreurs, [], `export de l'orchestrateur, instance ${nom}`);
}

/** Un refus d'une rubrique acceptable, et sa réponse. */
const refusDe = (n, date, garde, regles, reponse = null) => ({ n, date, garde, objet: 'objet-d-epreuve', regles, reponse });
const reponseDe = (decision, role, n, date) => ({ decision, role, n, date });
const livrableA2D = (cle, refus, kits, points, revisions) => ({ format: 'agent2dev.livrable/1', demande: { cle, titre: 'Demande d\'épreuve, chez le client Dupont', source: 'e'.repeat(64) }, versions: { specification: VERSION_A2D }, acceptable: { socle: 'socle-acceptable', version: VERSION_SA, refus }, ...(kits ? { kits } : {}), ...(points ? { points } : {}), ...(revisions ? { revisions } : {}) });
/** Une présentation d'un point de validation, et sa décision, ou null tant qu'elle attend. */
const pointDe = (n, date, point, decision = null) => ({ n, date, point, decision });
const decisionDe = (n, date, valeur) => ({ n, date, valeur, role: 'developpeur', canal: 'tableau-de-bord', commentaire: 'chez le client Dupont' });
/**
 * Des présentations au point donné, une toutes les trois heures à partir de `depart`, chacune décidée `delai`
 * secondes après, avec la valeur de `valeurs` à son rang ; leurs lignes à partir de `n0`.
 */
const pointsDecides = (n0, depart, point, valeurs, delai = 600) => valeurs.map((v, k) => {
  const t = Date.parse(depart) + k * 3 * 3600 * 1000;
  const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
  return pointDe(n0 + 2 * k, iso(t), point, decisionDe(n0 + 2 * k + 1, iso(t + delai * 1000), v));
});
const fois = (n, x) => Array(n).fill(x);
const journalA2T = (campagne, cle, refus, kits, revisions) => ({ format: 'agent2test.journal-de-tests/1', campagne, demande: { cle, texte: 'Demande d\'épreuve' }, versions: { specification: VERSION_A2T }, acceptable: { socle: 'socle-acceptable', version: VERSION_SA, refus }, ...(kits ? { kits } : {}), ...(revisions ? { revisions } : {}) });
/** Une entrée de la rubrique revisions : une publication, avec son sens et ses relâchements, ou un examen, avec son avis. */
const publicationDe = (n, date, empreinte, sens, relachements = 0) => ({ n, date, type: 'constitution.publiee', version: `2.${n}.0`, empreinte, sens, relachements, renforcements: sens === 'renforcement' ? 1 : 0 });
const examenDe2 = (n, date, empreinte, avis) => ({ n, date, type: 'constitution.examinee', version: `2.${n + 1}.0`, empreinte, avis });
/** Un kit d'une rubrique kits : sa remise, puis ses étapes, chacune à sa ligne de journal, avec son rôle. */
const kitDe = (n, date, environnement, empreinte, etapes = {}) => ({ n, date, environnement, empreinte, validation: null, application: null, retourArriere: null, ...etapes });
const etapeDe = (n, date, role, resultat) => ({ n, date, role, ...(resultat ? { resultat } : {}) });

/** Exporte, par l'outil d'export du binôme, des livrables et des journaux de tests dans le projet, sous le sel de l'instance `nom`. */
function binome(p, nom, ...contenus) {
  if (!existsSync(join(p, '.git'))) {
    git(p, 'init', '-q');
    for (const [k, v] of [['user.name', 'Epreuve'], ['user.email', 'epreuve@exemple.invalid'], ['commit.gpgsign', 'false'], ['core.autocrlf', 'false']]) git(p, 'config', k, v);
  }
  const d = temporaire('livrables');
  const fichiers = contenus.map((c, i) => {
    const f = join(d, `source-${i + 1}.json`);
    writeFileSync(f, JSON.stringify(c));
    return f;
  });
  const r = exporterBinome({ projet: p, fichiers, sel: SELS[nom] });
  assert.deepStrictEqual(r.erreurs, [], `export du binôme, instance ${nom}`);
}

/** Écrit un journal d'enveloppes chaîné, avec sa tête, à partir d'enveloppes partielles, sous le sel de l'instance `nom`. */
function ecrireJournal(p, journal, nom, partielles) {
  const lignes = [];
  for (const [i, x] of partielles.entries()) {
    lignes.push(JSON.stringify(canonique({ schema: 'socle-observation.enveloppe/1', numero: i + 1, instance: sha256(SELS[nom]), ...x, precedent: i === 0 ? null : sha256(lignes[i - 1]) })));
  }
  mkdirSync(join(p, 'docs', 'c7e'), { recursive: true });
  writeFileSync(join(p, journal), `${lignes.join('\n')}\n`);
  writeFileSync(join(p, journal.replace(/\.jsonl$/, '.tete')), `${JSON.stringify({ schema: 'socle-observation.enveloppe/1', numero: lignes.length, empreinte: sha256(lignes.at(-1)) })}\n`);
}

/** Numéro, dans le journal du générateur d'un projet, de l'enveloppe qui cite `invariant`. */
const numeroDuGenerateur = (p, invariant) => sansCR(readFileSync(join(p, JOURNAL), 'utf8')).trim().split('\n').map((l) => JSON.parse(l)).find((x) => x.invariant === invariant).numero;

/** Un observatoire d'épreuve : magasin et dépôt temporaires, projets inscrits. */
function observatoire(projets, options = {}) {
  const lieux = { magasin: join(temporaire('magasin'), MAGASIN), depot: options.depot ?? depot() };
  for (const p of projets) assert.deepStrictEqual(inscrire(p, lieux).erreurs, [], `inscription de ${p}`);
  return lieux;
}

/** Fichiers sous `racine`, chemin relatif → empreinte ; `sauf` : chemins relatifs écartés. */
function inventaire(racine, { sauf = [] } = {}) {
  const res = {};
  const parcourir = (dossier) => {
    for (const d of readdirSync(dossier, { withFileTypes: true })) {
      const chemin = join(dossier, d.name);
      const rel = relative(racine, chemin).split(sep).join('/');
      if (sauf.some((s) => rel === s || rel.startsWith(`${s}/`))) continue;
      if (d.isDirectory()) parcourir(chemin);
      else res[rel] = sha256(readFileSync(chemin, 'latin1'));
    }
  };
  parcourir(racine);
  return res;
}

function lancer(contexte, ...argv) {
  const sortie = [];
  const erreur = [];
  const code = principal(argv, (l) => sortie.push(l), (l) => erreur.push(l), contexte);
  return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
}

const cle = (c) => `${c.sorte} ${c.systeme} ${c.motif} ${c.profondeur ?? '-'}`;
const miroirDe = (lieux, nom) => join(lieux.magasin, 'instances', sha256(SELS[nom]), 'observations.jsonl');
const ecrireStatut = (d, fichier, statut) => writeFileSync(join(d, fichier), readFileSync(join(d, fichier), 'utf8').replace('statut: ouverte', statut));

// ---- D1 : inscription et relevé ----

test('D1 : le magasin est dans le répertoire Git commun du clone, partagé par ses worktrees, hors de l\'arbre de travail : jamais versionné ni publié', () => {
  const clone = temporaire('clone');
  git(clone, 'init', '-q');
  git(clone, '-c', 'user.name=Epreuve', '-c', 'user.email=epreuve@exemple.invalid', '-c', 'commit.gpgsign=false', 'commit', '-q', '--allow-empty', '-m', 'init');
  const magasin = magasinParDefaut(clone);
  assert.ok(memeChemin(dirname(dirname(magasin)), join(clone, '.git')), `${magasin} : sous le répertoire Git commun`);
  assert.equal(MAGASIN, 'agent2prompt/observatoire');
  const wt = join(temporaire('wt'), 'wt');
  git(clone, 'worktree', 'add', '-q', wt);
  assert.ok(memeChemin(dirname(dirname(magasinParDefaut(wt))), dirname(dirname(magasin))), 'un worktree du clone a le même magasin');
  assert.equal(magasinParDefaut(temporaire('hors-git')), null, 'hors d\'un dépôt Git, aucun magasin');
  assert.match(relever({ magasin: null }).erreurs[0], /n'est pas un dépôt Git : le magasin de l'observatoire se garde dans son répertoire Git commun/);

  const a = INSTANCES.A();
  assert.deepStrictEqual(inscrire(a, { magasin }).erreurs, []);
  assert.deepStrictEqual(relever({ magasin }).erreurs, []);
  assert.equal(git(clone, 'status', '--porcelain'), '', 'rien à versionner dans le clone');
  const fichiers = Object.keys(inventaire(magasin)).sort();
  assert.deepStrictEqual(fichiers, ['instances/' + sha256(SELS.A) + '/observations.jsonl', 'instances/' + sha256(SELS.A) + '/observations.tete', 'projets.json'].sort(), 'des miroirs d\'enveloppes et les projets inscrits, rien d\'autre');
  for (const ligne of readFileSync(join(magasin, fichiers[0]), 'utf8').trim().split('\n')) assert.deepStrictEqual(controlerEnveloppe(JSON.parse(ligne)), []);
});

test('D1 : un journal ne se relève que vérifié : un journal altéré ou réécrit depuis le dernier relevé est refusé, et son miroir ne fait que s\'allonger', () => {
  const vide = projet('vide');
  const lieux = observatoire([]);
  assert.match(inscrire(vide, lieux).erreurs[0], /aucun journal d'enveloppes/);
  const a = INSTANCES.A();
  assert.deepStrictEqual(inscrire(a, lieux), { erreurs: [], instance: sha256(SELS.A), deja: false });
  assert.deepStrictEqual(inscrire(a, lieux), { erreurs: [], instance: sha256(SELS.A), deja: true });
  const r1 = relever(lieux);
  assert.deepStrictEqual([r1.erreurs, r1.releves.map((x) => [x.ajoutees, x.total])], [[], [[24, 24]]], '20 enveloppes du champ, 4 du registre');
  const journal = () => sansCR(readFileSync(join(a, JOURNAL), 'utf8'));
  assert.equal(readFileSync(miroirDe(lieux, 'A'), 'utf8'), journal(), 'le miroir, ligne pour ligne');
  assert.deepStrictEqual(relever(lieux).releves.map((x) => x.ajoutees), [0]);

  ajouterAuChamp(a, 'ABCDE-3620', ...conformes('2026-11-07T09:00:00Z', 2, 'ABCDE-3620-3'));
  exporterInstance(a, 'A');
  const avant = readFileSync(miroirDe(lieux, 'A'), 'utf8');
  assert.deepStrictEqual(relever(lieux).releves.map((x) => x.ajoutees), [2]);
  assert.ok(readFileSync(miroirDe(lieux, 'A'), 'utf8').startsWith(avant), 'le miroir s\'allonge');

  const intact = journal();
  const lignes = intact.trim().split('\n');
  writeFileSync(join(a, JOURNAL), `${lignes.map((l, i) => (i === 4 ? l.replace(/"date":"[^"]+"/, '"date":"2026-11-04T09:31:00Z"') : l)).join('\n')}\n`);
  const miroir = readFileSync(miroirDe(lieux, 'A'), 'utf8');
  const r2 = relever(lieux);
  assert.ok(r2.erreurs.some((e) => /observations\.jsonl altéré, ligne 6 : empreinte du précédent fausse.* : son miroir reste tel quel$/.test(e)), r2.erreurs.join(' ; '));
  assert.equal(readFileSync(miroirDe(lieux, 'A'), 'utf8'), miroir);
  const q = projet('altere');
  cpSync(join(a, 'docs'), join(q, 'docs'), { recursive: true });
  assert.match(inscrire(q, lieux).erreurs[0], /altéré, .* : le projet n'est pas inscrit$/);

  // Un journal refait, cohérent mais autre : sa chaîne tient, il ne prolonge plus son miroir.
  rmSync(join(a, 'docs', 'c7e', 'observations.jsonl'));
  rmSync(join(a, 'docs', 'c7e', 'observations.tete'));
  exporterInstance(a, 'A', '1.2.0');
  const r3 = relever(lieux);
  assert.ok(r3.erreurs.some((e) => /journal réécrit depuis le dernier relevé : son miroir reste tel quel$/.test(e)), r3.erreurs.join(' ; '));
  assert.equal(readFileSync(miroirDe(lieux, 'A'), 'utf8'), miroir);

  // Un miroir altéré arrête tout relevé.
  writeFileSync(miroirDe(lieux, 'A'), miroir.replace('"OC1"', '"OC2"'));
  const r4 = relever(lieux);
  assert.ok(r4.erreurs.length > 0 && r4.erreurs.every((e) => /^magasin altéré, .* : rien n'est relevé$/.test(e)), r4.erreurs.join(' ; '));
  assert.ok(verifier(lieux).some((e) => /^miroir [0-9a-f]{8}\/observations\.jsonl, /.test(e)));
});

test('D1 : une enveloppe d\'un système ou d\'une version inconnus du dépôt est écartée de toute confrontation et signalée', () => {
  const [a, b, d] = [INSTANCES.A(), INSTANCES.B(), projet('D')];
  ajouterAuChamp(d, 'PQRST-9', ...corrige('2026-11-11T09:00:00Z', { type: 'fichier', ref: 'front/src/app/liste/pagination.ts' }, 'pagination-curseur', 1));
  exporterInstance(d, 'D', '9.9.9');
  const c = INSTANCES.C();
  const lieux = observatoire([a, b, c, d]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.equal(r.ecartees, 1, 'la correction de D, version 9.9.9');
  assert.ok(!r.candidats.some((x) => x.motif === 'pagination-curseur'), 'C seule compte : pas de récurrence avec D, au même motif et à la même profondeur');
  const e = etat(lieux);
  assert.equal(e.ecartees, 1);
  assert.deepStrictEqual(e.instances.find((i) => i.instance === PREFIXE.D).systemes.map((s) => [s.nom, s.derniere, s.ecart]), [['generateur-skill-ticket', '9.9.9', 'inconnue']]);
});

test('D1 : les journaux de chaque système d\'une instance se relèvent, chacun dans son miroir ; une instance aux journaux de sels différents n\'est pas inscrite', () => {
  const a = INSTANCES.A();
  orchestrateur(a, 'A', [DESACCORD]);
  orchestrateur(a, 'A', [DESACCORD], { concepts: `${JSON.stringify({ ...JSON.parse(DEPART), concepts: JSON.parse(DEPART).concepts.filter((c) => c.id !== 'C_PEDAGOGIE_001') }, null, 2)}\n`, date: '2026-11-21 09:00:00' });
  const lieux = observatoire([a]);
  const r = relever(lieux);
  assert.deepStrictEqual([r.erreurs, r.releves.map((x) => [x.journal, x.ajoutees])], [[], [[JOURNAL.split(sep).join('/'), 24], [JOURNAL_ORCHESTRATEUR, 2]]], 'le désaccord décidé, et le retrait d\'un concept du registre de départ');
  const dossier = join(lieux.magasin, 'instances', sha256(SELS.A));
  assert.deepStrictEqual(readdirSync(dossier).sort(), ['observations-orchestrateur-c7e.jsonl', 'observations-orchestrateur-c7e.tete', 'observations.jsonl', 'observations.tete']);
  const xs = readFileSync(join(dossier, 'observations-orchestrateur-c7e.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  for (const x of xs) assert.deepStrictEqual(controlerEnveloppe(x), []);
  const retrait = xs.find((x) => x.ancre.nature === 'concept');
  assert.deepStrictEqual([retrait.type, retrait.nature, retrait.ancre.ref], ['decision', 'retire', 'C_PEDAGOGIE_001'], 'un concept du registre de départ, en clair');
  assert.ok(controlerEnveloppe({ ...retrait, ancre: { nature: 'concept', ref: 'c-pedagogie-001' } }).some((e) => /^ancre\.ref : /.test(e)), 'un identifiant de concept d\'une autre forme est refusé');
  assert.deepStrictEqual(etat(lieux).instances[0].systemes.map((s) => [s.nom, s.derniere, s.ecart]), [['generateur-skill-ticket', '1.3.0', 'a-jour'], ['orchestrateur-c7e', VERSION_ORCHESTRATEUR, 'a-jour']]);

  const b = INSTANCES.B();
  const autre = projet('autre-sel');
  orchestrateur(autre, 'C', [['2026-11-10', 'FGHIJ-100', 'java:D4.INV-1', 'changeset modifié en place', 'respecter : un nouveau changeset']]);
  for (const f of [JOURNAL_ORCHESTRATEUR, JOURNAL_ORCHESTRATEUR.replace(/\.jsonl$/, '.tete')]) cpSync(join(autre, f), join(b, f));
  assert.match(inscrire(b, observatoire([])).erreurs[0], /ses journaux viennent d'instances différentes$/);
});

// ---- D2 : confrontation ----

test('D2 : une récurrence compte des instances distinctes : un même motif, à la même profondeur, pour un même système, dans au moins deux instances', () => {
  const [a, b, c] = [INSTANCES.A(), INSTANCES.B(), INSTANCES.C()];
  const copieDeB = projet('B2');
  cpSync(join(b, 'docs'), join(copieDeB, 'docs'), { recursive: true });
  // D : des verdicts conformes et un écart sur des critères, comme A : des motifs génériques, à la même profondeur.
  const d = projet('D');
  ajouterAuChamp(d, 'PQRST-9', ...conformes('2026-11-11T09:00:00Z', 2, 'PQRST-9'), { ...conformes('2026-11-11T10:00:00Z', 1, 'PQRST-9-E')[0], verdict: 'ecart', ecart: 'le critère C1 échoue' });
  exporterInstance(d, 'D');
  const lieux = observatoire([a, b, c, copieDeB, d]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.equal(r.instances, 4, 'cinq projets, quatre instances : la copie de B est B');
  assert.deepStrictEqual(r.candidats.map(cle), ['retour generateur-skill-ticket commit-hors-plan-back micro', 'recurrence generateur-skill-ticket requete-native meso-composants']);
  const recurrence = r.candidats[1];
  assert.deepStrictEqual([recurrence.instances, recurrence.versions], [2, ['1.3.0']]);
  assert.deepStrictEqual([...new Set(recurrence.references.map((x) => x.split(':')[0]))].sort(), [PREFIXE.A, PREFIXE.B].sort());
  assert.ok(!r.candidats.some((x) => ['ecart', 'conforme', 'correction', 'desaccord-entre-noeuds', 'pagination-curseur'].includes(x.motif)), 'ni motif générique, ni motif d\'une seule instance');
  const seule = confronter(observatoire([b]));
  assert.deepStrictEqual(seule.candidats, [], 'une instance seule ne fait pas de récurrence');
});

test('D2 : un retour remonte dès une instance : une proposition qui vise la spécification, retenue par le développeur de l\'instance', () => {
  const a = INSTANCES.A();
  const r = confronter(observatoire([a]));
  assert.deepStrictEqual(r.candidats.map(cle), ['retour generateur-skill-ticket commit-hors-plan-back micro'], 'le choix retenu sur une proposition du champ vise l\'instance : il n\'est pas un retour');
  assert.deepStrictEqual([r.candidats[0].instances, r.candidats[0].references], [1, [21, 22, 23, 24].map((n) => `${PREFIXE.A}:${n}`)], 'les deux relevés, la proposition et sa décision');
  const refusee = projet('A-refusee', { exemple: true });
  registre(refusee, 'refusee');
  exporterInstance(refusee, 'E');
  assert.deepStrictEqual(confronter(observatoire([refusee])).candidats, [], 'une proposition refusée par l\'instance ne remonte pas');
});

// ---- D6 : confrontation entre systèmes ----

test('D6 : un même invariant du dépôt, relevé par des écarts distincts de deux systèmes, ou dans deux instances, est un candidat ; un même écart ne compte qu\'une fois', () => {
  const a = INSTANCES.A();
  orchestrateur(a, 'A', [DESACCORD]);
  const seul = confronter(observatoire([a]));
  assert.deepStrictEqual(seul.candidats.map(cle), ['retour generateur-skill-ticket commit-hors-plan-back micro'], 'le désaccord du champ et sa ligne décidée au registre des écarts : un seul écart, compté une fois');
  orchestrateur(a, 'A', [DESACCORD, AUTRE_DESACCORD], { date: '2026-11-21 09:00:00' });
  const deux = confronter(observatoire([a]));
  const c = deux.candidats.find((x) => x.sorte === 'invariant');
  assert.deepStrictEqual({ ...c, references: undefined }, {
    sorte: 'invariant', systeme: 'orchestrateur-c7e', motif: 'ecart-orchestrateur-c7e-d6-inv-3', invariant: 'orchestrateur-c7e:D6.INV-3', systemes: ['generateur-skill-ticket', 'orchestrateur-c7e'],
    versions: [VERSION_ORCHESTRATEUR], instances: 1, ecarts: 2, enveloppes: 3, references: undefined,
  }, 'deux écarts distincts, deux systèmes : le candidat va à la spécification qui définit l\'invariant, à sa version courante');
  assert.deepStrictEqual(c.references, [`${PREFIXE.A}:generateur-skill-ticket:${numeroDuGenerateur(a, 'orchestrateur-c7e:D6.INV-3')}`, `${PREFIXE.A}:orchestrateur-c7e:1`, `${PREFIXE.A}:orchestrateur-c7e:2`]);

  // B et C : l'orchestrateur seul, un même invariant de java dans deux instances ; un invariant de l'orchestrateur
  // sur deux tickets de B, un seul système dans une seule instance ; un invariant que le dépôt d'épreuve ne définit pas.
  const [b, d] = [INSTANCES.B(), INSTANCES.C()];
  const sansDefinition = (cle) => ['2026-11-10', cle, 'SC2.INV-1', 'contrat changé sans version', 'respecter : une version 2'];
  orchestrateur(b, 'B', [
    ['2026-11-10', 'FGHIJ-100', 'java:D4.INV-1', 'changeset modifié en place', 'respecter : un nouveau changeset'],
    ['2026-11-10', 'FGHIJ-100', 'D8.INV-2', 'contradiction avec le socle', 'respecter : le socle l\'emporte'],
    ['2026-11-11', 'FGHIJ-101', 'D8.INV-2', 'contradiction avec le socle', 'respecter : le socle l\'emporte'],
    sansDefinition('FGHIJ-100'),
  ]);
  orchestrateur(d, 'C', [['2026-11-12', 'KLMNO-7', 'java:D4.INV-1', 'changeset modifié en place', `dérogation validée par ${PAR}`], sansDefinition('KLMNO-7')]);
  const r = confronter(observatoire([b, d]));
  assert.deepStrictEqual(r.candidats.filter((x) => x.sorte === 'invariant').map((x) => [x.invariant, x.systeme, x.motif, x.systemes, x.versions, x.instances, x.ecarts, x.enveloppes]), [
    ['java:D4.INV-1', 'java', 'ecart-java-d4-inv-1', ['orchestrateur-c7e'], [VERSION_JAVA], 2, 2, 2],
  ], 'java : deux instances ; D8.INV-2 : deux écarts, un système, une instance ; SC2.INV-1 : non défini par le dépôt d\'épreuve');
});

test('D6 : un candidat par invariant se propose à la spécification qui le définit, avec les systèmes qui l\'ont relevé, et ses références nomment le système de chaque enveloppe', () => {
  const a = INSTANCES.A();
  orchestrateur(a, 'A', [DESACCORD, AUTRE_DESACCORD]);
  const lieux = observatoire([a]);
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^ {2}invariant {2}orchestrateur-c7e, ecart-orchestrateur-c7e-d6-inv-3 : orchestrateur-c7e:D6\.INV-3, 2 systèmes, 1 instance, 3 enveloppes$/m);
  assert.match(sortie, /^moins de 2 instances : aucune récurrence ni règle trop large possible ; seuls remontent les retours, les invariants relevés par deux systèmes, les valeurs sans effet observé et les signaux au-delà de leur seuil$/m);
  const r = proposer({ ...lieux, date: '2026-11-24' });
  const fichier = `${PROPOSITIONS}/2026-11-24-orchestrateur-c7e-ecart-orchestrateur-c7e-d6-inv-3.md`;
  assert.ok(r.ecrites.includes(fichier), r.ecrites.join(' ; '));
  const texte = readFileSync(join(lieux.depot, fichier), 'utf8');
  const { entete, erreurs } = controlerProposition(texte);
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual([entete.sorte, entete.systeme, entete.invariant, entete.systemes, entete.versions, entete.profondeur, entete.instances, entete.enveloppes], ['invariant', 'orchestrateur-c7e', 'orchestrateur-c7e:D6.INV-3', ['generateur-skill-ticket', 'orchestrateur-c7e'], [VERSION_ORCHESTRATEUR], undefined, 1, 3]);
  for (const v of ['ABCDE', 'fuseau', 'pagination', PAR, ...Object.values(SELS), sha256(SELS.A)]) assert.ok(!texte.includes(v), `« ${v} » en clair`);
  const cas = [
    [texte.replace('systeme: orchestrateur-c7e', 'systeme: java'), /invariant : l'identifiant d'un invariant du dépôt, préfixé par la spécification visée/],
    [texte.replace(/^systemes: .*\n/m, ''), /systemes : la liste des systèmes/],
    [texte.replace(/^references: \[([0-9a-f]{8}):generateur-skill-ticket:/m, 'references: [$1:'), /references : une liste de références tronquées, instance:systeme:numero/],
    [texte.replace(/^references: \[([0-9a-f]{8}):generateur-skill-ticket:/m, 'references: [$1:java:'), /references : .* d'un système de la liste/],
    [texte.replace('statut: ouverte', 'profondeur: micro\nstatut: ouverte'), /profondeur : aucune pour une proposition par invariant/],
    [texte.replace(/^motif: .*$/m, 'motif: desaccord-entre-noeuds'), /motif « desaccord-entre-noeuds » : ecart-orchestrateur-c7e-d6-inv-3/],
    [texte.replace('sorte: invariant', 'sorte: recurrence'), /invariant, systemes : seulement pour une proposition par invariant/],
  ];
  for (const [mute, motif] of cas) assert.ok(controlerProposition(mute).erreurs.some((e) => motif.test(e)), `${motif} : ${controlerProposition(mute).erreurs.join(' ; ')}`);
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-25' }).ignorees.map((i) => i.raison.split(' : ')[0]), ['déjà proposée, ouverte', 'déjà proposée, ouverte']);

  ecrireStatut(lieux.depot, fichier, `statut: ratifiee\nversion: ${ORCHESTRATEUR_SUIVANT}\npr: 90`);
  const s = suivre(lieux).suivis.find((x) => x.fichier === fichier);
  assert.deepStrictEqual([s.sorte, s.invariant, s.effet, s.avant, s.apres], ['invariant', 'orchestrateur-c7e:D6.INV-3', 'indecidable', { motif: 2, enveloppes: 2 }, { motif: 0, enveloppes: 0 }], 'les écarts qui citent l\'invariant, parmi les enveloppes de la spécification qui le définit');
});

test('D2 : une décision vise une enveloppe du journal de son propre système : la décision d\'un système ne retient pas la proposition d\'un autre', () => {
  // Le générateur propose, pour sa spécification, sans décision ; l'orchestrateur promeut un concept proposé dans son
  // propre journal. Les deux enveloppes visées portent le même numéro, 1, chacune dans son journal.
  const p = projet('index');
  const date = '2026-11-20T09:00:00Z';
  ecrireJournal(p, JOURNAL.split(sep).join('/'), 'A', [
    { date, systeme: { nom: 'generateur-skill-ticket', version: '1.3.0' }, ordre: 'OC2', niveau: 'N2', type: 'proposition', motif: 'commit-hors-plan-back', sujet: 'agent:generateur-skill-ticket', source: { format: 'generateur.apprentissage/1', numero: 3 }, nature: 'recurrence', profondeur: 'micro', cible: 'specification', ancre: { nature: 'ticket', ref: sha256('ticket') } },
  ]);
  const concept = { nature: 'concept', ref: sha256('concept') };
  ecrireJournal(p, JOURNAL_ORCHESTRATEUR, 'A', [
    { date, systeme: { nom: 'orchestrateur-c7e', version: VERSION_ORCHESTRATEUR }, ordre: 'OC2', niveau: 'humain', type: 'proposition', motif: 'concept-observabilite', sujet: 'developpeur', source: { format: 'orchestrateur.concepts/1', numero: 1 }, nature: 'proposed', cible: 'instance', ancre: concept },
    { date, systeme: { nom: 'orchestrateur-c7e', version: VERSION_ORCHESTRATEUR }, ordre: 'OC2', niveau: 'humain', type: 'decision', motif: 'concept-observabilite', sujet: 'referent', source: { format: 'orchestrateur.concepts/1', numero: 2 }, nature: 'experimental', cible: 'instance', ancre: concept, decision: { valeur: 'retenue', vise: 1 } },
  ]);
  const r = confronter(observatoire([p]));
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.candidats, [], 'la promotion d\'un concept de l\'orchestrateur ne retient pas la proposition du générateur de même numéro');
});

// ---- D8 : confrontation de l'acceptable ----

test('D8 : les refus se confrontent par règle : refus, dérogations et faux refus comptés par système et par instance ; aucun ne fait de retour, de récurrence ni de candidat par invariant', () => {
  const [a, b] = [projet('A'), projet('B')];
  binome(a, 'A', livrableA2D('ECR-1', [
    refusDe(100, '2026-11-20T09:00:00Z', 'perimetre', ['SA1.INV-1']),
    refusDe(110, '2026-11-20T09:10:00Z', 'commandes', ['D6.INV-2'], reponseDe('deroger', 'referent', 111, '2026-11-20T09:11:00Z')),
  ]));
  binome(b, 'B', livrableA2D('FGH-2', [refusDe(200, '2026-11-21T09:00:00Z', 'commandes', ['D6.INV-2'], reponseDe('deroger', 'developpeur', 201, '2026-11-21T09:01:00Z'))]),
    journalA2T('C-1', 'FGH-2', [refusDe(300, '2026-11-21T10:00:00Z', 'perimetre', ['SA1.INV-1', 'D1.INV-5'], reponseDe('faux-refus', 'testeur', 301, '2026-11-21T10:01:00Z'))]));
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.candidats, [], 'deux dérogations d\'une même règle dans deux instances ne font pas de candidat par invariant ; un faux refus d\'une seule instance ne fait pas de règle trop large');
  assert.deepStrictEqual(r.acceptable, [
    { invariant: 'agent2dev:D6.INV-2', refus: 2, derogations: 2, fauxRefus: 0, systemes: ['agent2dev'], instances: 2 },
    { invariant: 'socle-acceptable:SA1.INV-1', refus: 2, derogations: 0, fauxRefus: 1, systemes: ['agent2dev', 'agent2test'], instances: 2 },
  ]);
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^acceptable : 2 règles citées par des refus$/m);
  assert.match(sortie, /^ {2}socle-acceptable:SA1\.INV-1 : 2 refus, 0 dérogation, 1 faux refus ; agent2dev, agent2test ; 2 instances$/m);
  assert.deepStrictEqual(etat(lieux).instances.find((i) => i.instance === PREFIXE.B).systemes.map((s) => [s.nom, s.derniere, s.ecart]), [['agent2dev', VERSION_A2D, 'a-jour'], ['agent2test', VERSION_A2T, 'a-jour']]);
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-25' }).ecrites, [], 'rien à proposer');
});

test('D8 : une règle déclarée infondée par des faux refus dans deux instances est proposée, trop large, à la spécification qui la définit ; des faux refus d\'une seule instance ne font que se compter', () => {
  const [a, b] = [projet('A'), projet('B')];
  // Une règle que le dépôt ne définit pas, venue d'un système plus récent que le clone : elle se compte, sans candidat.
  const inconnue = (n, date) => refusDe(n, date, 'commandes', ['D99.INV-9'], reponseDe('faux-refus', 'developpeur', n + 1, date));
  binome(a, 'A',
    livrableA2D('ECR-1', [refusDe(100, '2026-11-20T09:00:00Z', 'perimetre', ['SA1.INV-1'], reponseDe('faux-refus', 'developpeur', 101, '2026-11-20T09:01:00Z'))]),
    livrableA2D('ECR-2', [refusDe(120, '2026-11-20T10:00:00Z', 'perimetre', ['D1.INV-5'], reponseDe('faux-refus', 'referent', 121, '2026-11-20T10:01:00Z')), inconnue(130, '2026-11-20T11:00:00Z')]));
  const seule = confronter(observatoire([a]));
  assert.deepStrictEqual(seule.candidats, [], 'une seule instance : les faux refus se comptent');
  assert.deepStrictEqual(seule.acceptable.map((x) => [x.invariant, x.fauxRefus, x.instances]), [['agent2dev:D1.INV-5', 1, 1], ['agent2dev:D99.INV-9', 1, 1], ['socle-acceptable:SA1.INV-1', 1, 1]]);
  binome(b, 'B',
    journalA2T('C-7', 'KLM-3', [refusDe(400, '2026-11-22T09:00:00Z', 'perimetre', ['SA1.INV-1'], reponseDe('faux-refus', 'referent-qualite', 401, '2026-11-22T09:01:00Z'))]),
    livrableA2D('KLM-3', [refusDe(500, '2026-11-22T10:00:00Z', 'perimetre', ['D1.INV-5'], reponseDe('faux-refus', 'developpeur', 501, '2026-11-22T10:01:00Z')), inconnue(510, '2026-11-22T11:00:00Z')]));
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.candidats.map((c) => [c.sorte, c.systeme, c.motif, c.invariant, c.systemes, c.versions, c.instances, c.enveloppes]), [
    ['faux-refus', 'agent2dev', 'faux-refus-agent2dev-d1-inv-5', 'agent2dev:D1.INV-5', ['agent2dev'], [VERSION_A2D], 2, 2],
    ['faux-refus', 'socle-acceptable', 'faux-refus-socle-acceptable-sa1-inv-1', 'socle-acceptable:SA1.INV-1', ['agent2dev', 'agent2test'], [VERSION_SA], 2, 2],
  ], 'la règle du noyau va au socle de l\'acceptable, la règle de la constitution à Agent2Dev, chacune à sa version courante ; D99.INV-9, que le dépôt ne définit pas, n\'en fait pas');
  assert.deepStrictEqual(r.acceptable.find((x) => x.invariant === 'agent2dev:D99.INV-9'), { invariant: 'agent2dev:D99.INV-9', refus: 2, derogations: 0, fauxRefus: 2, systemes: ['agent2dev'], instances: 2 });
  assert.deepStrictEqual(r.candidats[1].references.slice().sort(), [`${PREFIXE.A}:agent2dev:2`, `${PREFIXE.B}:agent2test:2`].sort(), 'les faux refus, par instance, système et numéro');
  assert.match(lancer(lieux, 'confronter').sortie, /^ {2}faux-refus {2}socle-acceptable, faux-refus-socle-acceptable-sa1-inv-1 : socle-acceptable:SA1\.INV-1, 2 systèmes, 2 instances, 2 enveloppes$/m);

  const ecrites = proposer({ ...lieux, date: '2026-11-25' }).ecrites;
  const fichier = `${PROPOSITIONS}/2026-11-25-socle-acceptable-faux-refus-socle-acceptable-sa1-inv-1.md`;
  assert.deepStrictEqual(ecrites, [`${PROPOSITIONS}/2026-11-25-agent2dev-faux-refus-agent2dev-d1-inv-5.md`, fichier]);
  const texte = readFileSync(join(lieux.depot, fichier), 'utf8');
  const { entete, erreurs } = controlerProposition(texte);
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual([entete.sorte, entete.systeme, entete.invariant, entete.systemes, entete.versions, entete.profondeur, entete.instances, entete.enveloppes], ['faux-refus', 'socle-acceptable', 'socle-acceptable:SA1.INV-1', ['agent2dev', 'agent2test'], [VERSION_SA], undefined, 2, 2]);
  assert.match(texte, /^# Proposition : règle trop large, socle-acceptable:SA1\.INV-1$/m);
  for (const v of ['ECR-', 'KLM-', 'C-7', 'Dupont', 'objet-d-epreuve', ...Object.values(SELS), sha256(SELS.A)]) assert.ok(!texte.includes(v), `« ${v} » en clair`);
  const cas = [
    [texte.replace(/^motif: .*$/m, 'motif: ecart-socle-acceptable-sa1-inv-1'), /motif « ecart-socle-acceptable-sa1-inv-1 » : faux-refus-socle-acceptable-sa1-inv-1/],
    [texte.replace('sorte: faux-refus', 'sorte: invariant'), /motif « faux-refus-socle-acceptable-sa1-inv-1 » : ecart-socle-acceptable-sa1-inv-1/],
    [texte.replace('statut: ouverte', 'profondeur: micro\nstatut: ouverte'), /profondeur : aucune pour une proposition par invariant ou par faux refus/],
    [texte.replace('sorte: faux-refus', 'sorte: recurrence'), /invariant, systemes : seulement pour une proposition par invariant ou par faux refus/],
    [texte.replace('sorte: faux-refus', 'sorte: refus'), /sorte « refus » : retour, recurrence, invariant, faux-refus, valeur ou signal/],
    [texte.replace('systeme: socle-acceptable', 'systeme: agent2dev'), /invariant : l'identifiant d'un invariant du dépôt, préfixé par la spécification visée/],
  ];
  for (const [mute, motif] of cas) assert.ok(controlerProposition(mute).erreurs.some((e) => motif.test(e)), `${motif} : ${controlerProposition(mute).erreurs.join(' ; ')}`);
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-26' }).ignorees.map((i) => i.raison.split(' : ')[0]), ['déjà proposée, ouverte', 'déjà proposée, ouverte']);

  // Ratifiées : l'effet se mesure sur les faux refus qui citent la règle, dans les enveloppes de la spécification qui
  // la définit ; le socle de l'acceptable n'exporte pas : indécidable.
  ecrireStatut(lieux.depot, fichier, `statut: ratifiee\nversion: ${suivante(VERSION_SA)}\npr: 95`);
  ecrireStatut(lieux.depot, ecrites[0], `statut: ratifiee\nversion: ${suivante(VERSION_A2D)}\npr: 96`);
  const suivis = suivre(lieux).suivis;
  const s = (f) => suivis.find((x) => x.fichier === f);
  assert.deepStrictEqual([s(fichier).sorte, s(fichier).effet, s(fichier).avant, s(fichier).apres], ['faux-refus', 'indecidable', { motif: 0, enveloppes: 0 }, { motif: 0, enveloppes: 0 }]);
  assert.deepStrictEqual([s(ecrites[0]).effet, s(ecrites[0]).avant, s(ecrites[0]).apres], ['indecidable', { motif: 2, enveloppes: 10 }, { motif: 0, enveloppes: 0 }], 'deux faux refus de la règle parmi les dix enveloppes d\'Agent2Dev');
});

// ---- D3 : état de l'écosystème ----

test('D9 : les kits se comptent par système et par environnement, remis, validés, appliqués, en échec, défaits, en attente, sans nettoyage, avec leurs instances ; aucun ne fait de retour, de récurrence ni de candidat', () => {
  const [a, b] = [projet('A'), projet('B')];
  binome(a, 'A',
    livrableA2D('ECR-1', [], [
      kitDe(100, '2026-11-20T09:00:00Z', 'dev', '1'.repeat(64), { validation: etapeDe(101, '2026-11-20T09:01:00Z', 'developpeur'), application: etapeDe(102, '2026-11-20T09:05:00Z', 'developpeur', 'applique'), retourArriere: etapeDe(103, '2026-11-20T10:00:00Z', 'developpeur') }),
      kitDe(110, '2026-11-20T11:00:00Z', 'dev', '2'.repeat(64), { validation: etapeDe(111, '2026-11-20T11:01:00Z', 'developpeur') }),
    ]),
    journalA2T('C-1', 'ECR-1', [], [kitDe(200, '2026-11-20T12:00:00Z', 'test', '3'.repeat(64), { validation: etapeDe(201, '2026-11-20T12:01:00Z', 'testeur'), application: etapeDe(202, '2026-11-20T12:05:00Z', 'developpeur', 'applique') })]));
  binome(b, 'B', livrableA2D('FGH-2', [], [
    kitDe(300, '2026-11-21T09:00:00Z', 'dev', '4'.repeat(64), { validation: etapeDe(301, '2026-11-21T09:01:00Z', 'developpeur'), application: etapeDe(302, '2026-11-21T09:05:00Z', 'developpeur', 'echec') }),
    kitDe(310, '2026-11-21T10:00:00Z', 'dev', '5'.repeat(64)),
    kitDe(320, '2026-11-21T11:00:00Z', 'dev', '6'.repeat(64), { validation: etapeDe(321, '2026-11-21T11:01:00Z', 'developpeur'), application: etapeDe(322, '2026-11-21T11:05:00Z', 'developpeur', 'applique') }),
  ]));
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.kits, [
    { systeme: 'agent2dev', environnement: 'dev', remis: 5, valides: 4, appliques: 2, echecs: 1, retoursArriere: 1, enAttente: 1, nonNettoyes: 0, instances: 2 },
    { systeme: 'agent2test', environnement: 'test', remis: 1, valides: 1, appliques: 1, echecs: 0, retoursArriere: 0, enAttente: 0, nonNettoyes: 1, instances: 1 },
  ], 'un échec comprend son retour arrière : il ne compte pas parmi les kits défaits ; un kit dev appliqué sans retour arrière n\'est pas un kit test à nettoyer');
  assert.deepStrictEqual([r.candidats, r.acceptable], [[], []], 'aucun retour, aucune récurrence dans deux instances, aucun candidat par invariant ni par faux refus : des comptes seulement');
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-25' }).ecrites, [], 'rien à proposer');
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^kits : des comptes, sans candidat$/m);
  assert.match(sortie, /^ {2}agent2dev, kit dev : 5 remis, 4 validés, 2 appliqués, 1 échec, 1 défait ; 1 en attente d'application ; 2 instances$/m);
  assert.match(sortie, /^ {2}agent2test, kit test : 1 remis, 1 validé, 1 appliqué, 0 échec, 0 défait ; 1 sans nettoyage déclaré ; 1 instance$/m);
  assert.deepStrictEqual(JSON.parse(lancer(lieux, 'confronter', '--json').sortie).kits, r.kits);
  const instances = etat(lieux).instances;
  const systemesDe = (nom) => instances.find((i) => i.instance === PREFIXE[nom]).systemes.map((s) => [s.nom, s.ecart]);
  assert.deepStrictEqual([systemesDe('A'), systemesDe('B')], [[['agent2dev', 'a-jour'], ['agent2test', 'a-jour']], [['agent2dev', 'a-jour']]], 'les kits comptent dans l\'état de l\'écosystème comme toute enveloppe');
});

test('D8 et D9 : les refus de la garde de l\'orchestrateur, ses réponses et les étapes de son kit dev, exportés par lui, se confrontent avec ceux du binôme, par règle et par système', () => {
  const [a, b] = [projet('A'), projet('B')];
  binome(a, 'A', livrableA2D('ECR-1', [refusDe(100, '2026-11-20T09:00:00Z', 'commandes', ['SA2.INV-1'])]));
  // L'orchestrateur de l'instance B : deux refus de sa garde, le premier déclaré faux refus, et un kit dev remis, validé, appliqué.
  const ticket = 'XYZ-9';
  const empreinte = 'f'.repeat(64);
  const kit = `docs/demandes/${ticket}/kits/dev-001.json`;
  orchestrateur(b, 'B', [
    ['2026-11-21', ticket, 'socle-acceptable:SA2.INV-1', 'refus commandes : docker', 'refus'],
    ['2026-11-21', ticket, 'socle-acceptable:SA2.INV-2, orchestrateur-c7e:D4.INV-3', 'refus commandes : --force', 'refus'],
    ['2026-11-22', ticket, 'socle-acceptable:SA2.INV-1', 'réponse au refus de la ligne 1', `faux refus déclaré par ${PAR} : docker ps ne fait que lister`],
  ]);
  writeFileSync(join(b, 'docs', 'c7e', 'registre-kits.md'), ['# Registre des kits', '', '| Date | Ticket | Kit | Empreinte | Étape | Par |', '|---|---|---|---|---|---|',
    ...[['2026-11-22', 'remis', 'orchestrateur'], ['2026-11-22', 'validé', PAR], ['2026-11-23', 'appliqué', PAR]].map(([date, etape, par]) => `| ${date} | ${ticket} | ${kit} | ${empreinte} | ${etape} | ${par} |`), ''].join('\n'));
  git(b, 'add', '--', 'docs/c7e/registre-kits.md');
  execFileSync('git', ['commit', '-q', '-m', 'Registre des kits'], { cwd: b, env: { ...process.env, GIT_AUTHOR_DATE: '2026-11-23 09:00:00 +0000', GIT_COMMITTER_DATE: '2026-11-23 09:00:00 +0000' }, stdio: ['ignore', 'pipe', 'ignore'] });
  assert.deepStrictEqual(exporterOrchestrateur({ projet: b, sel: SELS.B }).erreurs, []);
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.acceptable, [
    { invariant: 'socle-acceptable:SA2.INV-1', refus: 2, derogations: 0, fauxRefus: 1, systemes: ['agent2dev', 'orchestrateur-c7e'], instances: 2 },
    { invariant: 'socle-acceptable:SA2.INV-2', refus: 1, derogations: 0, fauxRefus: 0, systemes: ['orchestrateur-c7e'], instances: 1 },
  ]);
  assert.deepStrictEqual(r.kits, [{ systeme: 'orchestrateur-c7e', environnement: 'dev', remis: 1, valides: 1, appliques: 1, echecs: 0, retoursArriere: 0, enAttente: 0, nonNettoyes: 0, instances: 1 }]);
  assert.deepStrictEqual(r.candidats, [], 'un faux refus d\'une seule instance ne fait pas de règle trop large');
});

test('D8 et D9, depuis 1.9.0 : les refus de la garde du générateur, les réponses du développeur et les étapes de ses kits dev et démo, exportés par lui, se confrontent avec ceux des autres systèmes ; un kit démo appliqué sans retour arrière compte sans nettoyage déclaré, comme un kit test', () => {
  const [a, b] = [projet('A'), projet('B')];
  binome(a, 'A', livrableA2D('ECR-1', [refusDe(100, '2026-11-20T09:00:00Z', 'commandes', ['SA2.INV-1'])]));
  // Le skill racine de l'arbre ABCDE-3900 de l'instance B : un refus de sa garde, déclaré faux refus ; son kit dev
  // appliqué ; deux kits démo appliqués, le premier défait par son retour arrière, le second non.
  const cle = 'ABCDE-3900';
  const kit = (environnement, n, debut, etapes) => etapes.map(([etape, par], i) => ({
    date: `2026-11-21T${debut}:0${i}:00Z`, type: 'kit', auteur: 'acceptable.mjs', environnement, manifeste: `docs/demandes/${cle}/kits/${environnement}-00${n}.json`,
    empreinte: `${n}${environnement === 'dev' ? 'd' : 'e'}`.repeat(32), etape, ...(par ? { par } : {}),
  }));
  ajouterAuChamp(b, cle,
    { date: '2026-11-21T09:00:00Z', type: 'refus', auteur: 'acceptable.mjs', ancre: { type: 'noeud', ref: cle }, garde: 'commandes', objet: 'spring-boot:run', regles: ['socle-acceptable:SA2.INV-1'] },
    { date: '2026-11-21T09:01:00Z', type: 'retour', auteur: 'acceptable.mjs', nature: 'faux-refus', vise: 1, par: PAR, contenu: 'la démo locale ne démarre pas la production' },
    ...kit('dev', 1, '10', [['remis'], ['validé', PAR], ['appliqué', PAR]]),
    ...kit('demo', 1, '11', [['remis'], ['validé', PAR], ['appliqué', PAR], ['retour arrière', PAR]]),
    ...kit('demo', 2, '12', [['remis'], ['validé', PAR], ['appliqué', PAR]]));
  exporterInstance(b, 'B', '1.8.0');
  const lieux = observatoire([a, b], { depot: depot({ courante: '1.8.0' }) });
  const r = confronter(lieux);
  assert.deepStrictEqual([r.erreurs, r.ecartees], [[], 0]);
  assert.deepStrictEqual(r.acceptable, [{ invariant: 'socle-acceptable:SA2.INV-1', refus: 2, derogations: 0, fauxRefus: 1, systemes: ['agent2dev', 'generateur-skill-ticket'], instances: 2 }]);
  assert.deepStrictEqual(r.kits, [
    { systeme: 'generateur-skill-ticket', environnement: 'demo', remis: 2, valides: 2, appliques: 2, echecs: 0, retoursArriere: 1, enAttente: 0, nonNettoyes: 1, instances: 1 },
    { systeme: 'generateur-skill-ticket', environnement: 'dev', remis: 1, valides: 1, appliques: 1, echecs: 0, retoursArriere: 0, enAttente: 0, nonNettoyes: 0, instances: 1 },
  ], 'le nettoyage d\'un kit démo est son retour arrière ; un kit dev appliqué n\'a pas de nettoyage à déclarer');
  assert.deepStrictEqual(r.candidats, [], 'un faux refus d\'une seule instance ne fait pas de règle trop large');
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^ {2}generateur-skill-ticket, kit démo : 2 remis, 2 validés, 2 appliqués, 0 échec, 1 défait ; 1 sans nettoyage déclaré ; 1 instance$/m);
  assert.match(sortie, /^ {2}generateur-skill-ticket, kit dev : 1 remis, 1 validé, 1 appliqué, 0 échec, 0 défait ; 1 instance$/m);
  const journal = sansCR(readFileSync(join(b, 'docs', 'c7e', 'observations.jsonl'), 'utf8'));
  for (const v of ['spring-boot:run', PAR, 'la démo locale', cle, 'kits/demo-001.json', '1e'.repeat(32)]) assert.ok(!journal.includes(v), `en clair dans le journal du générateur : « ${v} »`);
});

test('D10 : les décisions aux points de validation se comptent par système et par point, retenues, amendées, refusées, en attente, avec leurs délais médian et maximal et leurs instances ; aucun candidat', () => {
  const [a, b] = [projet('A'), projet('B')];
  binome(a, 'A', livrableA2D('ECR-1', [], null, [
    pointDe(100, '2026-11-20T09:00:00Z', 'V2', decisionDe(101, '2026-11-20T09:30:00Z', 'corriger')),
    pointDe(102, '2026-11-20T10:00:00Z', 'V2', decisionDe(103, '2026-11-20T10:10:00Z', 'valider')),
    pointDe(104, '2026-11-20T10:20:00Z', 'V3'),
  ]));
  // Chez B, la décision arrive après une présentation plus récente : la date de son enveloppe est avancée, son délai non.
  const [p200, p202] = [pointDe(200, '2026-11-21T09:00:00Z', 'V2'), pointDe(202, '2026-11-21T12:00:00Z', 'V2')];
  binome(b, 'B', livrableA2D('FGH-2', [], null, [p200, p202]));
  binome(b, 'B', livrableA2D('FGH-2', [], null, [{ ...p200, decision: decisionDe(201, '2026-11-21T11:00:00Z', 'rejeter') }, p202]));
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.signaux, [
    { systeme: 'agent2dev', point: 'V2', presentes: 4, retenues: 1, amendees: 1, refusees: 1, enAttente: 1, delaiMedian: 1800, delaiMax: 7200, instances: 2 },
    { systeme: 'agent2dev', point: 'V3', presentes: 1, retenues: 0, amendees: 0, refusees: 0, enAttente: 1, delaiMedian: null, delaiMax: null, instances: 1 },
  ], 'le délai vient de la mesure de chaque décision : 1 800, 600 et 7 200 secondes, et non des dates de ses enveloppes, qui en donneraient 10 800 chez B');
  assert.deepStrictEqual([r.candidats, r.acceptable, r.kits], [[], [], []], 'une décision retenue sur une présentation n\'est pas un retour, ni une récurrence, ni un écart : des comptes seulement');
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-25' }).ecrites, [], 'rien à proposer');
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^signaux des points de validation : un candidat « signal » au-delà de son seuil, sur 20 décisions d'une instance$/m);
  assert.match(sortie, /^ {2}agent2dev, point V2 : 4 présentations, 1 retenue, 1 amendée, 1 refusée, 1 en attente ; délai médian 30 min, maximal 2,0 h ; 2 instances$/m);
  assert.match(sortie, /^ {2}agent2dev, point V3 : 1 présentation, 0 retenue, 0 amendée, 0 refusée, 1 en attente ; aucun délai ; 1 instance$/m);
  assert.deepStrictEqual(JSON.parse(lancer(lieux, 'confronter', '--json').sortie).signaux, r.signaux);
  // Une enveloppe à la mesure mal formée n'entre pas : le schéma fermé du socle la refuse.
  const x = sansCR(readFileSync(join(b, 'docs', 'c7e', 'observations-agent2dev.jsonl'), 'utf8')).trim().split('\n').map((l) => JSON.parse(l))[2];
  assert.deepStrictEqual([x.type, x.date, x.mesure], ['decision', '2026-11-21T12:00:00Z', { nom: 'delai-decision', valeur: 7200 }], 'la décision de B : date avancée, délai intact');
  assert.deepStrictEqual(controlerEnveloppe(x), []);
  assert.match(controlerEnveloppe({ ...x, mesure: { nom: 'Délai', valeur: -1 } }).join(' ; '), /mesure\.nom « Délai » : le nom que définit une correspondance.*mesure\.valeur -1 : un entier positif ou nul/);
  assert.match(controlerEnveloppe({ ...x, mesure: { nom: 'delai-decision', valeur: 7200, unite: 's' } }).join(' ; '), /champ inconnu mesure\.unite/);
});

test('D10 : un signal au-delà de son seuil, sur vingt décisions d\'une instance, fait un candidat signal à agent2dev, dès une instance : au point V2, la moitié au moins amendées ou refusées ; un délai médian d\'au moins 24 heures ; en deçà, des comptes', () => {
  const [a, b] = [projet('A'), projet('B')];
  // A : vingt décisions au point V2, la moitié amendées ou refusées, chacune en dix minutes.
  binome(a, 'A', livrableA2D('ECR-1', [], null, pointsDecides(100, '2026-11-20T08:00:00Z', 'V2', [...fois(6, 'corriger'), ...fois(4, 'rejeter'), ...fois(10, 'valider')])));
  // B : dix-neuf décisions au point V2, toutes amendées, en dix minutes ; vingt et une au point V3, en vingt-cinq heures.
  binome(b, 'B', livrableA2D('FGH-2', [], null, [...pointsDecides(100, '2026-11-20T08:00:00Z', 'V2', fois(19, 'corriger')), ...pointsDecides(300, '2026-11-23T08:00:00Z', 'V3', fois(21, 'choisir'), 25 * 3600)]));
  const lieux = observatoire([a, b]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.candidats.map(({ references, ...c }) => c), [
    { sorte: 'signal', systeme: 'agent2dev', motif: 'signal-delai-decision', versions: [VERSION_A2D], instances: 1, enveloppes: 40, mesures: [{ instance: PREFIXE.B, decisions: 40, mediane: 90000 }] },
    { sorte: 'signal', systeme: 'agent2dev', motif: 'signal-point-v2', versions: [VERSION_A2D], instances: 1, enveloppes: 20, mesures: [{ instance: PREFIXE.A, decisions: 20, amendees: 10 }] },
  ], 'A : la moitié au point V2, sur vingt décisions, en dix minutes ; B : dix-neuf au point V2 ne suffisent pas, mais le délai médian de ses quarante décisions atteint 25 heures');
  assert.ok(r.candidats[1].references.length === 20 && r.candidats[1].references.every((x) => x.startsWith(`${PREFIXE.A}:`)), 'ses références : les décisions de V2 de A');
  assert.match(lancer(lieux, 'confronter').sortie, /^ {2}signal {2}agent2dev, signal-point-v2 : 1 instance, 20 enveloppes$/m);
  // La proposition : à agent2dev, sans profondeur, la clause du catalogue et les mesures, aucune donnée d'une instance.
  const p = proposer({ ...lieux, date: '2026-12-07' });
  assert.deepStrictEqual(p.ecrites, [`${PROPOSITIONS}/2026-12-07-agent2dev-signal-delai-decision.md`, `${PROPOSITIONS}/2026-12-07-agent2dev-signal-point-v2.md`]);
  const [delai, v2] = p.ecrites.map((f) => readFileSync(join(lieux.depot, f), 'utf8'));
  const { entete, erreurs } = controlerProposition(v2);
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual([entete.sorte, entete.systeme, entete.motif, entete.versions, entete.instances, entete.enveloppes, entete.profondeur], ['signal', 'agent2dev', 'signal-point-v2', [VERSION_A2D], 1, 20, undefined]);
  assert.match(v2, /Le signal observe la clause de `agent-tdd-jira` \(EVOLUTION\.md, section 10\.6\), et se lit avec les présentations du point V2\./);
  assert.match(v2, new RegExp(`Mesures : \`${PREFIXE.A}\`, 10 décisions amendées ou refusées sur 20\\.`));
  assert.match(delai, new RegExp(`\`agents-paralleles-gitlab\`[^]*Mesures : \`${PREFIXE.B}\`, délai médian 25,0 h sur 40 décisions\\.`));
  for (const texte of [delai, v2]) assert.doesNotMatch(texte, /Dupont|client|ECR-1|FGH-2/, 'aucune donnée d\'une instance');
  for (const [texte, motif] of [[v2.replace('systeme: agent2dev', 'systeme: agent2test'), /systeme « agent2test » : agent2dev, pour une proposition par signal/], [v2.replace('motif: signal-point-v2', 'motif: signal-point-v3'), /motif « signal-point-v3 » : signal-delai-decision ou signal-point-v2/], [v2.replace('statut: ouverte', 'profondeur: micro\nstatut: ouverte'), /profondeur : aucune pour une proposition par signal/]]) {
    assert.match(controlerProposition(texte).erreurs.join(' ; '), motif);
  }
  // Ouverte, elle ne se répète pas ; refusée, elle ne revient qu'avec une instance nouvelle.
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-12-08' }).ignorees.map((i) => i.raison), p.ecrites.map((f) => `déjà proposée, ouverte : ${f}`));
  ecrireStatut(lieux.depot, p.ecrites[1], 'statut: refusee\npr: 97');
  assert.equal(proposer({ ...lieux, date: '2026-12-09' }).ignorees.find((i) => i.candidat === 'agent2dev, signal-point-v2').raison, `refusée, sans instance nouvelle : ${p.ecrites[1]}`);
  const c = projet('C');
  binome(c, 'C', livrableA2D('KLM-3', [], null, pointsDecides(100, '2026-11-24T08:00:00Z', 'V2', fois(20, 'rejeter'))));
  assert.deepStrictEqual(inscrire(c, lieux).erreurs, []);
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-12-10' }).ecrites, [`${PROPOSITIONS}/2026-12-10-agent2dev-signal-point-v2.md`]);
});

test('D5 : l\'effet d\'une proposition par signal ratifiée se lit dans les décisions d\'Agent2Dev avant et après la version qui la porte : observé sous le seuil, non observé au-delà, indécidable sous vingt décisions de part et d\'autre', () => {
  const a = projet('A');
  binome(a, 'A', livrableA2D('ECR-1', [], null, pointsDecides(100, '2026-11-20T08:00:00Z', 'V2', [...fois(12, 'corriger'), ...fois(8, 'valider')])));
  const lieux = observatoire([a]);
  const [fichier] = proposer({ ...lieux, date: '2026-12-07' }).ecrites;
  assert.equal(fichier, `${PROPOSITIONS}/2026-12-07-agent2dev-signal-point-v2.md`);
  const VERSION = suivante(VERSION_A2D);
  ecrireStatut(lieux.depot, fichier, `statut: ratifiee\nversion: ${VERSION}\npr: 98`);
  // Le dépôt d'épreuve publie la version qui porte la proposition : la courante devient une ancienne.
  const manifeste = join(lieux.depot, 'specs', 'agent2dev', 'manifest.json');
  const m = JSON.parse(readFileSync(manifeste, 'utf8'));
  writeFileSync(manifeste, JSON.stringify({ ...m, version: VERSION, previousVersions: [...(m.previousVersions ?? []), { version: m.version, file: `archives/SKILL-v${m.version}.md` }] }));
  const suivi = (f) => suivre(lieux).suivis.find((s) => s.fichier === f);
  assert.deepStrictEqual(suivi(fichier), { fichier, systeme: 'agent2dev', motif: 'signal-point-v2', profondeur: null, sorte: 'signal', statut: 'ratifiee', version: VERSION, avant: { decisions: 20, amendees: 12 }, apres: { decisions: 0, amendees: 0 }, effet: 'indecidable' });
  // Après la version : vingt décisions, trois refusées, sous le seuil.
  const apres = (cle, n0, valeurs) => ({ ...livrableA2D(cle, [], null, pointsDecides(n0, '2026-12-01T08:00:00Z', 'V2', valeurs)), versions: { specification: VERSION } });
  binome(a, 'A', apres('ECR-2', 500, [...fois(3, 'rejeter'), ...fois(17, 'valider')]));
  assert.deepStrictEqual([suivi(fichier).apres, suivi(fichier).effet], [{ decisions: 20, amendees: 3 }, 'observe']);
  assert.match(lancer(lieux, 'suivre').sortie, new RegExp(`^ratifiee en ${VERSION.replace(/\./g, '\\.')} {2}${fichier} : effet observé \\(avant : 12 amendées ou refusées sur 20 décisions ; après : 3 amendées ou refusées sur 20 décisions\\)$`, 'm'));
  // Vingt de plus, dix-huit amendées : vingt et une sur quarante, le seuil atteint.
  binome(a, 'A', apres('ECR-3', 700, [...fois(18, 'corriger'), ...fois(2, 'valider')]));
  assert.deepStrictEqual([suivi(fichier).apres, suivi(fichier).effet], [{ decisions: 40, amendees: 21 }, 'non-observe']);
  // Le délai : la médiane des décisions de part et d'autre.
  const fichierDelai = `${PROPOSITIONS}/2026-12-07-agent2dev-signal-delai-decision.md`;
  writeFileSync(join(lieux.depot, fichierDelai), readFileSync(join(lieux.depot, fichier), 'utf8').replace('motif: signal-point-v2', 'motif: signal-delai-decision'));
  assert.deepStrictEqual(suivi(fichierDelai), { fichier: fichierDelai, systeme: 'agent2dev', motif: 'signal-delai-decision', profondeur: null, sorte: 'signal', statut: 'ratifiee', version: VERSION, avant: { decisions: 20, mediane: 600 }, apres: { decisions: 40, mediane: 600 }, effet: 'observe' });
});

test('D3 : chaque instance est comparée aux versions publiées des systèmes qu\'elle exporte : à jour, en retard, ou inconnue', () => {
  const [a, b] = [INSTANCES.A('1.3.0'), INSTANCES.B('1.4.0')];
  const d = projet('D');
  ajouterAuChamp(d, 'PQRST-9', ...conformes('2026-11-11T09:00:00Z', 1, 'PQRST-9'));
  exporterInstance(d, 'D', '9.9.9');
  const lieux = observatoire([a, b, d], { depot: depot({ courante: '1.4.0' }) });
  const e = etat(lieux);
  assert.deepStrictEqual(e.erreurs, []);
  const vue = Object.fromEntries(e.instances.map((i) => [i.instance, i.systemes.map((s) => [s.derniere, s.publiee, s.ecart])]));
  assert.deepStrictEqual(vue, { [PREFIXE.A]: [['1.3.0', '1.4.0', 'en-retard']], [PREFIXE.B]: [['1.4.0', '1.4.0', 'a-jour']], [PREFIXE.D]: [['9.9.9', '1.4.0', 'inconnue']] });
  assert.deepStrictEqual(e.instances.find((i) => i.instance === PREFIXE.A).chemins, [a]);
});

test('D1 : inscrire --essai dit ce que l\'observatoire lirait d\'un projet, ses journaux, leurs enveloppes et leurs systèmes, et si l\'instance est inscrite, sans rien écrire', () => {
  const a = INSTANCES.A('1.3.0');
  const lieux = { magasin: join(temporaire('magasin'), MAGASIN), depot: depot() };
  const r = essayerInscription(a, lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual([r.chemin, r.instance, r.deja, r.journaux.map((j) => [j.journal, j.systemes])], [resolve(a), PREFIXE.A, false, [['docs/c7e/observations.jsonl', [{ nom: 'generateur-skill-ticket', version: '1.3.0' }]]]]);
  assert.ok(r.journaux[0].enveloppes > 0);
  assert.ok(!existsSync(lieux.magasin), 'rien n\'est inscrit ni écrit, pas même le magasin');
  const essai = lancer(lieux, 'inscrire', '--projet', a, '--essai');
  assert.deepStrictEqual(essai, { code: 0, sortie: [`essai d'inscription de ${resolve(a)} : rien n'est inscrit`, `  docs/c7e/observations.jsonl : ${r.journaux[0].enveloppes} enveloppes ; generateur-skill-ticket 1.3.0`, `  instance ${PREFIXE.A}, pas encore inscrite`].join('\n'), erreur: '' });
  assert.ok(!existsSync(lieux.magasin));
  assert.deepStrictEqual(inscrire(a, lieux).erreurs, []);
  const avant = inventaire(lieux.magasin);
  assert.match(lancer(lieux, 'inscrire', '--projet', a, '--essai').sortie, new RegExp(`^ {2}instance ${PREFIXE.A}, déjà inscrite$`, 'm'));
  assert.deepStrictEqual(inventaire(lieux.magasin), avant, 'l\'essai d\'un projet inscrit n\'écrit rien non plus');
  // Les refus sont ceux de l'inscription.
  const vide = projet('V');
  assert.deepStrictEqual(lancer(lieux, 'inscrire', '--projet', vide, '--essai'), lancer(lieux, 'inscrire', '--projet', vide));
  assert.equal(lancer(lieux, 'inscrire', '--essai').code, 2);
});

test('D15.INV-2 : l\'observatoire n\'inscrit que le dépôt de tickets d\'une application : inscrire et son essai refusent un dépôt de l\'application, même porteur de journaux, et un dépôt de tickets non conforme, sans rien écrire au magasin', () => {
  const a = INSTANCES.A('1.3.0');
  // Un dépôt de l'application qui porte encore les journaux d'une installation d'avant le dépôt de tickets.
  const application = temporaire('application');
  git(application, 'init', '-q');
  mkdirSync(join(application, 'docs', 'c7e'), { recursive: true });
  for (const f of readdirSync(join(a, 'docs', 'c7e')).filter((x) => /^observations/.test(x))) cpSync(join(a, 'docs', 'c7e', f), join(application, 'docs', 'c7e', f));
  const distant = INSTANCES.A('1.3.0');
  git(distant, 'remote', 'add', 'origin', 'https://forge.exemple.invalid/equipe/tickets.git');
  const lieux = { magasin: join(temporaire('magasin'), MAGASIN), depot: depot() };
  for (const [nom, p, ecart] of [['un dépôt de l\'application', application, /pas un dépôt de tickets : docs\/c7e\/depots\.json absent/], ['un dépôt de tickets avec un dépôt distant', distant, /le dépôt de tickets a un dépôt distant, origin/]]) {
    for (const r of [inscrire(p, lieux), essayerInscription(p, lieux)]) {
      assert.match(r.erreurs[0], new RegExp(`^dépôt de tickets non conforme : .*${ecart.source}`), nom);
      assert.equal(r.erreurs.at(-1), `${resolve(p)} : l'observatoire n'inscrit que le dépôt de tickets d'une application (observatoire:D15.INV-2)`, nom);
    }
    const cli = lancer(lieux, 'inscrire', '--projet', p);
    assert.equal(cli.code, 1, nom);
    assert.deepStrictEqual(lancer(lieux, 'inscrire', '--projet', p, '--essai'), cli, `${nom} : l'essai refuse comme l'inscription`);
    assert.ok(!existsSync(lieux.magasin), `${nom} : rien n'est écrit, pas même le magasin`);
  }
  // Le dépôt de tickets conforme s'inscrit.
  assert.deepStrictEqual(inscrire(a, lieux).erreurs, []);
});

test('D3 : etat --ligne résume le magasin du poste en une ligne à citer, des nombres et des noms de spécification seulement ; le vérificateur en contrôle la forme, sans en recalculer les nombres', () => {
  const [a, b] = [INSTANCES.A('1.3.0'), INSTANCES.B('1.4.0')];
  const d = projet('D');
  ajouterAuChamp(d, 'PQRST-9', ...conformes('2026-11-11T09:00:00Z', 1, 'PQRST-9'));
  exporterInstance(d, 'D', '9.9.9');
  const lieux = observatoire([a, b, d], { depot: depot({ courante: '1.4.0' }) });
  const r = resumerInstances(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  const e = etat(lieux);
  const c = confronter(lieux);
  assert.deepStrictEqual(r.resume, {
    instances: 3,
    enveloppes: e.instances.reduce((n, i) => n + i.enveloppes, 0),
    ecartees: e.ecartees,
    systemes: [{ nom: 'generateur-skill-ticket', instances: 3 }],
    candidats: Object.fromEntries(['retour', 'recurrence', 'invariant', 'faux-refus', 'valeur', 'signal'].map((s) => [s, c.candidats.filter((x) => x.sorte === s).length])),
    propositions: { ouverte: 0, ratifiee: 0, refusee: 0 },
  }, 'D, à une version inconnue du dépôt, compte parmi les instances du générateur, et ses enveloppes parmi les écartées');
  assert.ok(r.resume.ecartees > 0);
  const ligne = lancer(lieux, 'etat', '--ligne', '--date', '2026-12-08').sortie;
  assert.equal(ligne, ligneDesInstances(r.resume, '2026-12-08'));
  assert.match(ligne, /^- Instances lues \(magasin du poste, le 2026-12-08\) : 3 instances, \d+ enveloppes, dont \d+ écartées? ; instances par système : generateur-skill-ticket 3 ; candidats : (aucun retour|1 retour|\d+ retours), .+ ; propositions du dépôt : aucune ouverte, aucune ratifiée, aucune refusée$/);
  for (const x of [...Object.values(SELS), ...Object.values(SELS).map((s) => sha256(s)), ...Object.values(PREFIXE), a, b, d, 'PQRST-9']) assert.ok(!ligne.includes(x), 'ni sel, ni empreinte, ni chemin, ni clé de ticket');
  for (const args of [['--ligne', '--json'], ['--date', '2026-12-08'], ['--ligne', '--date']]) assert.equal(lancer(lieux, 'etat', ...args).code, 2, args.join(' '));
  assert.match(lancer(lieux, 'etat', '--ligne', '--date', '08/12/2026').erreur, /date « 08\/12\/2026 » : AAAA-MM-JJ/);
  // Le vérificateur : la forme, les systèmes du dépôt, pas plus d'instances par système que la ligne n'en compte.
  writeFileSync(join(lieux.depot, 'CHANGELOG.md'), `# Journal\n\n${ligne}\n`);
  assert.deepStrictEqual(controlerInstancesLues({ depot: lieux.depot }), { erreurs: [], lignes: 1 });
  const specifications = new Set(['generateur-skill-ticket', 'orchestrateur-c7e']);
  assert.deepStrictEqual(controlerLigneDesInstances(ligne, specifications), []);
  for (const [mauvaise, attendu] of [
    [ligne.replace('3 instances,', '3 instance,'), /la forme qu'écrit etat --ligne est attendue : accords/],
    [ligne.replace('generateur-skill-ticket 3', 'inconnu-du-depot 3'), /système « inconnu-du-depot » : une spécification du dépôt/],
    [ligne.replace('generateur-skill-ticket 3', 'generateur-skill-ticket 4'), /système generateur-skill-ticket : de 1 à 3 instances/],
    [ligne.replace('le 2026-12-08', 'le 2026-13-08'), /date « 2026-13-08 » : AAAA-MM-JJ/],
    [ligne.replace(' ; candidats : ', ' ; candidat : '), /la forme qu'écrit etat --ligne est attendue/],
    [ligne.replace('generateur-skill-ticket 3', 'orchestrateur-c7e 1, generateur-skill-ticket 3'), /systèmes par ordre alphabétique/],
  ]) assert.match(controlerLigneDesInstances(mauvaise, specifications).join(' ; '), attendu, mauvaise);
  writeFileSync(join(lieux.depot, 'CHANGELOG.md'), `# Journal\n\n${ligne.replace('3 instances,', '3 instance,')}\n`);
  assert.match(controlerInstancesLues({ depot: lieux.depot }).erreurs[0], /^CHANGELOG, « - Instances lues \(magasin du poste, le 2026-12-08\) : 3 insta… » : la forme qu'écrit etat --ligne est attendue/);
});

// ---- D4 : propositions ----

test('D4 : une proposition ne porte que des valeurs minimisées, et aucun texte, chemin ni nom d\'une instance n\'entre dans le dépôt', () => {
  const [a, b, c] = [INSTANCES.A(), INSTANCES.B(), INSTANCES.C()];
  const lieux = observatoire([a, b, c]);
  const r = proposer({ ...lieux, date: '2026-11-24' });
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.ecrites, [
    `${PROPOSITIONS}/2026-11-24-generateur-skill-ticket-commit-hors-plan-back-micro.md`,
    `${PROPOSITIONS}/2026-11-24-generateur-skill-ticket-requete-native-meso-composants.md`,
  ]);
  const enClair = ['ABCDE', 'FGHIJ', 'KLMNO', 'Dupont', 'client', PAR, RESUME, 'exemple', a, b, c, ...Object.values(SELS), ...Object.values(SELS).map((s) => sha256(s))];
  for (const f of r.ecrites) {
    const texte = readFileSync(join(lieux.depot, f), 'utf8');
    const { entete, erreurs } = controlerProposition(texte);
    assert.deepStrictEqual(erreurs, [], f);
    assert.equal(entete.statut, 'ouverte');
    for (const v of enClair) assert.ok(!texte.includes(v), `${f} : « ${v} » en clair`);
  }
  const { entete } = controlerProposition(readFileSync(join(lieux.depot, r.ecrites[1]), 'utf8'));
  assert.deepStrictEqual([entete.sorte, entete.motif, entete.profondeur, entete.instances, entete.versions], ['recurrence', 'requete-native', 'meso-composants', 2, ['1.3.0']]);
  const bon = readFileSync(join(lieux.depot, r.ecrites[0]), 'utf8');
  const cas = [
    [bon.replace('statut: ouverte', 'statut: ouverte\nchemin: /home/dev/clients/dupont'), /clé inconnue chemin/],
    [bon.replace(/^motif: .*$/m, 'motif: Requête native du client'), /motif « Requête native du client »/],
    [bon.replace(/^references: \[.*\]$/m, `references: [${sha256(SELS.A)}:21]`), /references : une liste de références tronquées/],
    [bon.replace('statut: ouverte', 'statut: ratifiee'), /version : la version du système qui porte la proposition ratifiée/],
    [bon.replace('statut: ouverte', 'statut: ouverte\npr: 80'), /pr : le numéro de la pull request/],
    [bon.replace('format: observatoire.proposition/1', 'format: autre/1'), /format « autre\/1 »/],
    [bon.replace(/^---\n/, ''), /en-tête absent/],
  ];
  for (const [texte, motif] of cas) {
    const { erreurs } = controlerProposition(texte);
    assert.ok(erreurs.some((e) => motif.test(e)), `${motif} : ${erreurs.join(' ; ')}`);
  }
});

test('D4 : l\'observatoire n\'écrit dans le dépôt que des propositions, sans toucher aux projets ; une ouverte ou une ratifiée ne se répète pas, une refusée ne revient qu\'avec une instance nouvelle', () => {
  const [a, b, c] = [INSTANCES.A(), INSTANCES.B(), INSTANCES.C()];
  const lieux = observatoire([a, b, c]);
  const projets = [a, b, c].map((p) => inventaire(p));
  const avant = inventaire(lieux.depot);
  const r1 = proposer({ ...lieux, date: '2026-11-24' });
  assert.equal(r1.ecrites.length, 2);
  const apres = inventaire(lieux.depot);
  assert.deepStrictEqual(Object.keys(apres).filter((k) => !(k in avant)).sort(), r1.ecrites.slice().sort(), 'rien que les propositions');
  for (const [k, v] of Object.entries(avant)) assert.equal(apres[k], v, `${k} inchangé`);
  assert.deepStrictEqual([a, b, c].map((p) => inventaire(p)), projets, 'les projets sont seulement lus');

  const r2 = proposer({ ...lieux, date: '2026-11-25' });
  assert.deepStrictEqual([r2.ecrites, r2.ignorees.map((i) => i.raison.split(' : ')[0])], [[], ['déjà proposée, ouverte', 'déjà proposée, ouverte']]);
  ecrireStatut(lieux.depot, r1.ecrites[0], 'statut: ratifiee\nversion: 1.4.0\npr: 80');
  ecrireStatut(lieux.depot, r1.ecrites[1], 'statut: refusee\npr: 81');
  const r3 = proposer({ ...lieux, date: '2026-11-26' });
  assert.deepStrictEqual([r3.ecrites, r3.ignorees.map((i) => i.raison.split(' : ')[0])], [[], ['déjà ratifiée, en 1.4.0', 'refusée, sans instance nouvelle']]);

  const e = projet('E');
  ajouterAuChamp(e, 'UVWXY-3', ...corrige('2026-11-20T09:00:00Z', { type: 'scenario', ref: 'UVWXY-3-S01' }, 'requete-native', 1));
  exporterInstance(e, 'E');
  assert.deepStrictEqual(inscrire(e, lieux).erreurs, []);
  const r4 = proposer({ ...lieux, date: '2026-11-27' });
  assert.deepStrictEqual(r4.ecrites, [`${PROPOSITIONS}/2026-11-27-generateur-skill-ticket-requete-native-meso-composants.md`], 'une instance nouvelle rouvre une proposition refusée');
  assert.equal(controlerProposition(readFileSync(join(lieux.depot, r4.ecrites[0]), 'utf8')).entete.instances, 3);
  assert.deepStrictEqual(lirePropositions(lieux.depot).erreurs, []);
});

test('D12 : les révisions des constitutions se comptent par système : publications par sens, entrées relâchées, examens par avis, et instances ; aucun candidat', () => {
  const [a, b2] = [projet('A'), projet('B')];
  const [c1, c2, c3] = ['1', '2', '3'].map((c) => c.repeat(64));
  binome(a, 'A', livrableA2D('ABC-1', [], null, null, [publicationDe(3, '2026-11-20T09:00:00Z', c1, 'premiere'), examenDe2(5, '2026-11-21T09:00:00Z', c2, 'reserve'), publicationDe(6, '2026-11-21T09:05:00Z', c2, 'relachement', 2)]));
  binome(b2, 'B', livrableA2D('FGH-1', [], null, null, [publicationDe(4, '2026-11-20T10:00:00Z', c1, 'premiere'), publicationDe(7, '2026-11-22T10:00:00Z', c3, 'renforcement')]), journalA2T('C-1', 'FGH-1', [], null, [publicationDe(2, '2026-11-20T11:00:00Z', c1, 'premiere'), examenDe2(8, '2026-11-23T11:00:00Z', c3, 'defavorable'), publicationDe(9, '2026-11-23T11:30:00Z', c3, 'relachement', 1)]));
  const lieux = observatoire([a, b2]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.revisions, [
    { systeme: 'agent2dev', publications: 4, premieres: 2, neutres: 0, renforcements: 1, relachements: 1, entreesRelachees: 2, examens: 1, favorables: 0, reserves: 1, defavorables: 0, instances: 2 },
    { systeme: 'agent2test', publications: 2, premieres: 1, neutres: 0, renforcements: 0, relachements: 1, entreesRelachees: 1, examens: 1, favorables: 0, reserves: 0, defavorables: 1, instances: 1 },
  ]);
  assert.deepStrictEqual([r.candidats, r.acceptable, r.kits, r.signaux], [[], [], [], []], 'des comptes seulement : aucun candidat, ni règle, ni kit, ni signal');
  assert.deepStrictEqual(proposer({ ...lieux, date: '2026-11-26' }).ecrites, [], 'rien à proposer : un relâchement examiné est une décision du développeur, non un retour');
  assert.deepStrictEqual(JSON.parse(lancer(lieux, 'confronter', '--json').sortie).revisions, r.revisions);
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, /^révisions des constitutions : des comptes, sans candidat$/m);
  assert.match(sortie, /^ {2}agent2dev : 4 publications, 2 premières, 0 neutre, 1 renforcement, 1 relâchement de 2 entrées ; 1 examen : 0 favorable, 1 réservé, 0 défavorable ; 2 instances$/m);
  assert.match(sortie, /^ {2}agent2test : 2 publications, 1 première, 0 neutre, 0 renforcement, 1 relâchement de 1 entrée ; 1 examen : 0 favorable, 0 réservé, 1 défavorable ; 1 instance$/m);
  // Le socle admet l'observateur extérieur et l'ancre de la constitution ; une révision n'a pas d'invariant.
  const x = sansCR(readFileSync(join(a, 'docs', 'c7e', 'observations-agent2dev.jsonl'), 'utf8')).trim().split('\n').map((l) => JSON.parse(l))[1];
  assert.deepStrictEqual([x.sujet, x.ancre.nature, x.invariant, controlerEnveloppe(x)], ['observateur-externe', 'constitution', undefined, []]);
  assert.match(controlerEnveloppe({ ...x, sujet: 'examinateur' }).join(' ; '), /sujet « examinateur »/);
  assert.match(controlerEnveloppe({ ...x, ancre: { nature: 'grand-livre', ref: x.ancre.ref } }).join(' ; '), /ancre\.nature/);
});

// ---- D11 : examens indépendants ----

/** Une proposition au format observatoire.proposition/1, au statut donné, avec son corps. */
const propositionDe = (statut, corps = '## Ce qui change\n\nLa règle de requête native se précise.\n') =>
  `---\nformat: observatoire.proposition/1\ndate: 2026-11-26\nsysteme: generateur-skill-ticket\nversions: [1.3.0]\nsorte: recurrence\nmotif: requete-native\nprofondeur: meso-composants\ninstances: 2\nenveloppes: 3\nreferences: [0123abcd:12, 4567cdef:4, 4567cdef:9]\n${statut}\n---\n\n${corps}`;
/** Un examen au format observatoire.examen/1 : son en-tête, puis son corps. */
const examenDe = (entete, corps = '## Avis\n\n- Les preuves viennent de deux instances, sur le même motif.\n') => `---\n${entete}\n---\n\n${corps}`;
const EXAMEN_DE_PROPOSITION = 'format: observatoire.examen/1\ndate: 2026-11-26\nobjet: proposition\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: favorable';

test('D11 : un examen suit le format observatoire.examen/1 : en-tête fermé, objet et cible, examinateur, modèle et avis, corps sous ## Avis', () => {
  const bon = examenDe('format: observatoire.examen/1\ndate: 2026-11-26\nobjet: specification\nsysteme: agent2dev\nversion: 1.5.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: reserve');
  assert.deepStrictEqual(controlerExamen(bon, 'agent2dev-1.5.0.md'), { entete: { format: 'observatoire.examen/1', date: '2026-11-26', objet: 'specification', systeme: 'agent2dev', version: '1.5.0', examinateur: 'observateur-externe', modele: 'gemini-3-flash-preview', avis: 'reserve' }, erreurs: [] });
  const cas = [
    [bon.replace('avis: reserve', 'avis: reserve\nauteur: Fred Dupont'), /clé inconnue auteur/],
    [bon.replace('avis: reserve', 'avis: neutre'), /avis « neutre » : favorable, reserve ou defavorable/],
    [bon.replace('examinateur: observateur-externe', 'examinateur: developpeur'), /examinateur « developpeur » : le rôle observateur-externe/],
    [bon.replace('modele: gemini-3-flash-preview', 'modele: Gemini 3, chez le client Dupont'), /modele « Gemini 3, chez le client Dupont »/],
    [bon.replace('objet: specification', 'objet: version'), /objet « version » : proposition, specification, constitution ou evolution/],
    [bon.replace('version: 1.5.0', 'version: 1.5'), /version « 1\.5 » : la version qui porte le relâchement/],
    [bon.replace('date: 2026-11-26', 'date: 26/11/2026'), /date « 26\/11\/2026 »/],
    [bon.replace(/## Avis\n\n- .*\n$/, 'Favorable, sans plus.\n'), /corps : ## Avis, puis les points de l'examinateur/],
    [bon.replace('format: observatoire.examen/1', 'format: observatoire.proposition/1'), /format « observatoire\.proposition\/1 », attendu observatoire\.examen\/1/],
    [bon.replace('avis: reserve\n', ''), /clé requise absente avis/],
    [bon.replace(/^---\n/, ''), /en-tête absent/],
  ];
  for (const [texte, motif] of cas) {
    const { erreurs } = controlerExamen(texte, 'agent2dev-1.5.0.md');
    assert.ok(erreurs.some((e) => motif.test(e)), `${motif} : ${erreurs.join(' ; ')}`);
  }
  assert.match(controlerExamen(bon, 'agent2dev-1.4.0.md').erreurs.join(' ; '), /nom du fichier : agent2dev-1\.5\.0\.md, celui de la spécification et de sa version/);
  const deConstitution = examenDe('format: observatoire.examen/1\ndate: 2026-11-26\nobjet: constitution\nsysteme: agent2dev\nversion: 2.2.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: reserve');
  assert.deepStrictEqual(controlerExamen(deConstitution, '2.2.0.md').erreurs, [], 'l\'examen d\'une constitution, dans son instance, porte le nom de sa version');
  assert.match(controlerExamen(deConstitution, 'agent2dev-2.2.0.md').erreurs.join(' ; '), /nom du fichier : 2\.2\.0\.md, la version de la constitution/);
  const deProposition = examenDe(EXAMEN_DE_PROPOSITION);
  assert.deepStrictEqual(controlerExamen(deProposition, '2026-11-26-x.md').erreurs, []);
  assert.match(controlerExamen(deProposition.replace('objet: proposition', 'objet: proposition\nsysteme: agent2dev'), '2026-11-26-x.md').erreurs.join(' ; '), /systeme, version : seulement pour l'examen d'une spécification/);
  // Le contrat d'évolution : sa seule version, sous le nom evolution-<version>.md (D13.INV-5).
  const deContrat = examenDe('format: observatoire.examen/1\ndate: 2026-11-30\nobjet: evolution\nversion: 1.1.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: favorable');
  assert.deepStrictEqual(controlerExamen(deContrat, 'evolution-1.1.0.md'), { entete: { format: 'observatoire.examen/1', date: '2026-11-30', objet: 'evolution', version: '1.1.0', examinateur: 'observateur-externe', modele: 'gemini-3-flash-preview', avis: 'favorable' }, erreurs: [] });
  assert.match(controlerExamen(deContrat, 'evolution-1.0.0.md').erreurs.join(' ; '), /nom du fichier : evolution-1\.1\.0\.md, la version du contrat/);
  assert.match(controlerExamen(deContrat, 'agent2dev-1.1.0.md').erreurs.join(' ; '), /nom du fichier : evolution-1\.1\.0\.md/);
  assert.match(controlerExamen(deContrat.replace('objet: evolution', 'objet: evolution\nsysteme: agent2dev'), 'evolution-1.1.0.md').erreurs.join(' ; '), /systeme : absent de l'examen du contrat d'évolution, qui ne porte que sa version/);
  assert.match(controlerExamen(deContrat.replace('version: 1.1.0\n', ''), 'evolution-1.1.0.md').erreurs.join(' ; '), /version « undefined » : la version du contrat qui le relâche/);
  assert.match(controlerExamen(deContrat.replace('version: 1.1.0', 'version: 1.1'), 'evolution-1.1.md').erreurs.join(' ; '), /version « 1\.1 » : la version du contrat qui le relâche/);
});

test('D11 : une proposition ne se ratifie qu\'avec son examen, du même nom, qui la vise ; contre un avis défavorable, elle lui répond ; un refus n\'en demande pas', () => {
  const d = temporaire('depot');
  const nom = '2026-11-26-generateur-skill-ticket-requete-native-meso-composants.md';
  mkdirSync(join(d, PROPOSITIONS), { recursive: true });
  mkdirSync(join(d, EXAMENS), { recursive: true });
  const ecrire = (rel, texte) => writeFileSync(join(d, rel), texte);
  ecrire(`${PROPOSITIONS}/${nom}`, propositionDe('statut: ouverte'));
  ecrire(`${PROPOSITIONS}/2026-11-26-agent2dev-faux-refus-agent2dev-d1-inv-5.md`, propositionDe('statut: refusee\npr: 81').replace('systeme: generateur-skill-ticket', 'systeme: agent2dev').replace('sorte: recurrence\nmotif: requete-native\nprofondeur: meso-composants', 'sorte: faux-refus\nmotif: faux-refus-agent2dev-d1-inv-5\ninvariant: agent2dev:D1.INV-5\nsystemes: [agent2dev]').replace('references: [0123abcd:12, 4567cdef:4, 4567cdef:9]', 'references: [0123abcd:agent2dev:12, 4567cdef:agent2dev:4]'));
  assert.deepStrictEqual([lirePropositions(d).erreurs, controlerRatifications(d).erreurs], [[], []], 'une ouverte attend, une refusée se décide seule');
  ecrire(`${PROPOSITIONS}/${nom}`, propositionDe('statut: ratifiee\nversion: 1.4.0\npr: 80'));
  assert.deepStrictEqual(controlerRatifications(d).erreurs, [`${PROPOSITIONS}/${nom} : ratifiée sans examen, ${EXAMENS}/${nom} attendu (D11.INV-1)`]);
  ecrire(`${EXAMENS}/${nom}`, examenDe(EXAMEN_DE_PROPOSITION));
  assert.deepStrictEqual([lireExamens(d).examens.map((e) => [e.fichier, e.entete.avis]), lireExamens(d).erreurs, controlerRatifications(d).erreurs], [[[`${EXAMENS}/${nom}`, 'favorable']], [], []]);
  ecrire(`${EXAMENS}/${nom}`, examenDe(EXAMEN_DE_PROPOSITION.replace('avis: favorable', 'avis: defavorable')));
  assert.deepStrictEqual(controlerRatifications(d).erreurs, [`${PROPOSITIONS}/${nom} : ratifiée contre un avis défavorable, sans « ## Réponse à l'examen » dans son corps`], 'un avis ne décide pas, mais il demande sa réponse');
  ecrire(`${PROPOSITIONS}/${nom}`, propositionDe('statut: ratifiee\nversion: 1.4.0\npr: 80', '## Ce qui change\n\nLa règle se précise.\n\n## Réponse à l\'examen\n\nLa règle se précise sans s\'affaiblir.\n'));
  assert.deepStrictEqual(controlerRatifications(d).erreurs, []);
  // L'examen d'une constitution vit dans son instance, jamais dans le dépôt.
  ecrire(`${EXAMENS}/2.2.0.md`, examenDe('format: observatoire.examen/1\ndate: 2026-11-26\nobjet: constitution\nsysteme: agent2dev\nversion: 2.2.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: reserve'));
  assert.deepStrictEqual(lireExamens(d).erreurs, [`${EXAMENS}/2.2.0.md : l'examen d'une constitution vit dans son instance, constitution/examens/, non dans le dépôt`]);
  rmSync(join(d, EXAMENS, '2.2.0.md'));
  // Un examen sans sa proposition, ou qui vise une spécification sous le nom d'une proposition.
  ecrire(`${EXAMENS}/2026-11-26-autre.md`, examenDe(EXAMEN_DE_PROPOSITION));
  ecrire(`${EXAMENS}/${nom}`, examenDe('format: observatoire.examen/1\ndate: 2026-11-26\nobjet: specification\nsysteme: generateur-skill-ticket\nversion: 1.4.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: favorable'));
  assert.deepStrictEqual(lireExamens(d).erreurs, [
    `${EXAMENS}/2026-11-26-autre.md : aucune proposition ${PROPOSITIONS}/2026-11-26-autre.md à examiner`,
    `${EXAMENS}/${nom} : nom du fichier : generateur-skill-ticket-1.4.0.md, celui de la spécification et de sa version`,
  ]);
  assert.deepStrictEqual(controlerRatifications(d).erreurs, [], 'un examen hors format est relevé une fois, par lireExamens');
  // La commande verifier les relève, et n'écrit rien.
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: d };
  const avant = inventaire(d);
  const r = lancer(contexte, 'verifier');
  assert.equal(r.code, 1);
  assert.match(r.erreur, /^ALTÉRÉ {2}observatoire\/examens\/2026-11-26-autre\.md : aucune proposition/m);
  assert.deepStrictEqual(inventaire(d), avant, 'verifier ne fait que lire');
  rmSync(join(d, EXAMENS, '2026-11-26-autre.md'));
  ecrire(`${EXAMENS}/${nom}`, examenDe(EXAMEN_DE_PROPOSITION.replace('avis: favorable', 'avis: defavorable')));
  ecrire(`${PROPOSITIONS}/${nom}`, propositionDe('statut: ratifiee\nversion: 1.4.0\npr: 80'));
  assert.deepStrictEqual(lancer(contexte, 'verifier'), { code: 1, sortie: '', erreur: `ALTÉRÉ  ${PROPOSITIONS}/${nom} : ratifiée contre un avis défavorable, sans « ## Réponse à l'examen » dans son corps` });
  ecrire(`${EXAMENS}/${nom}`, examenDe(EXAMEN_DE_PROPOSITION));
  assert.deepStrictEqual(lancer(contexte, 'verifier'), { code: 0, sortie: 'magasin, propositions et examens intacts', erreur: '' });
  // Une proposition dont l'examen, valide, vise une spécification : il ne compte pas pour la ratifier.
  const piege = 'generateur-skill-ticket-1.4.0.md';
  ecrire(`${PROPOSITIONS}/${piege}`, propositionDe('statut: ratifiee\nversion: 1.4.0\npr: 82'));
  ecrire(`${EXAMENS}/${piege}`, examenDe('format: observatoire.examen/1\ndate: 2026-11-26\nobjet: specification\nsysteme: generateur-skill-ticket\nversion: 1.4.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: favorable'));
  assert.deepStrictEqual(controlerRatifications(d).erreurs, [`${PROPOSITIONS}/${piege} : son examen, ${EXAMENS}/${piege}, ne vise pas une proposition`]);
});

// ---- D5 : suivi ----

test('D5 : l\'effet d\'une proposition ratifiée se mesure avant et après sa version : observé, non observé, ou indécidable sous vingt enveloppes', () => {
  const ratifiee = (lieux) => {
    const r = proposer({ ...lieux, date: '2026-11-24' });
    const fichier = r.ecrites.find((f) => f.includes('requete-native'));
    ecrireStatut(lieux.depot, fichier, 'statut: ratifiee\nversion: 1.4.0\npr: 80');
    return fichier;
  };
  const suivi = (lieux, fichier) => suivre(lieux).suivis.find((s) => s.fichier === fichier);

  const [a, b] = [INSTANCES.A(), INSTANCES.B()];
  const lieux = observatoire([a, b], { depot: depot({ courante: '1.4.0' }) });
  const fichier = ratifiee(lieux);
  const s1 = suivi(lieux, fichier);
  assert.deepStrictEqual([s1.effet, s1.avant, s1.apres], ['indecidable', { motif: 4, enveloppes: 26 }, { motif: 0, enveloppes: 0 }], 'quatre corrections requete-native sur 26 enveloppes, rien après');
  assert.ok(s1.avant.enveloppes >= SEUIL_ENVELOPPES);
  ajouterAuChamp(b, 'FGHIJ-200', ...conformes('2026-12-01T09:00:00Z', 19, 'FGHIJ-200'));
  exporterInstance(b, 'B', '1.4.0');
  assert.equal(suivi(lieux, fichier).effet, 'indecidable', 'dix-neuf enveloppes après la version : sous le seuil');
  ajouterAuChamp(b, 'FGHIJ-200', ...conformes('2026-12-02T09:00:00Z', 1, 'FGHIJ-201'));
  exporterInstance(b, 'B', '1.4.0');
  assert.deepStrictEqual([suivi(lieux, fichier).effet, suivi(lieux, fichier).apres], ['observe', { motif: 0, enveloppes: 20 }]);
  const autre = suivre(lieux).suivis.find((s) => s.fichier !== fichier);
  assert.deepStrictEqual([autre.statut, autre.effet], ['ouverte', null], 'une proposition ouverte n\'a pas d\'effet à mesurer');

  const [a2, b2] = [INSTANCES.A(), INSTANCES.B()];
  const lieux2 = observatoire([a2, b2], { depot: depot({ courante: '1.4.0' }) });
  const fichier2 = ratifiee(lieux2);
  ajouterAuChamp(b2, 'FGHIJ-300', ...conformes('2026-12-01T09:00:00Z', 15, 'FGHIJ-300'));
  for (let k = 0; k < 5; k++) ajouterAuChamp(b2, 'FGHIJ-300', ...corrige(`2026-12-02T0${k}:00:00Z`, { type: 'scenario', ref: `FGHIJ-300-S0${k}` }, 'requete-native', 16 + 2 * k));
  exporterInstance(b2, 'B', '1.4.0');
  const s2 = suivi(lieux2, fichier2);
  assert.deepStrictEqual([s2.effet, s2.apres], ['non-observe', { motif: 5, enveloppes: 20 }], 'cinq sur vingt après, quatre sur vingt-six avant : la part du motif monte');
});

// ---- D13 : le dépôt observé ----

const ARBITRE = ['user.name', 'Epreuve', 'user.email', 'epreuve@exemple.invalid', 'commit.gpgsign', 'false', 'core.autocrlf', 'false'];
const datee = (iso) => ({ ...process.env, GIT_AUTHOR_DATE: `${iso} +0000`, GIT_COMMITTER_DATE: `${iso} +0000` });
/** Un commit daté sur la branche courante, qui ajoute une ligne au CHANGELOG. */
const commiter = (d, iso, message, ligne = `<!-- ${message} -->`) => {
  appendFileSync(join(d, 'CHANGELOG.md'), `${ligne}\n`);
  git(d, 'add', 'CHANGELOG.md');
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: d, env: datee(iso), stdio: 'ignore' });
};
/** Une pull request : sa branche, partie de la branche principale, ses commits, puis sa fusion par merge commit. */
const pullRequest = (d, n, branche, commits, fusion, sujet = `Merge pull request #${n} from Epreuve/${branche}`) => {
  git(d, 'checkout', '-q', '-b', branche, 'principale');
  for (const [iso, message, ligne] of commits) commiter(d, iso, message, ligne);
  git(d, 'checkout', '-q', 'principale');
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', sujet, '-m', 'Titre de la pull request', branche], { cwd: d, env: datee(fusion), stdio: 'ignore' });
};
/** La ligne du CHANGELOG qui consigne les décisions ratifiées d'une pull request. */
const ratifiees = (n, texte) => `- Décisions ratifiées (pull request n° ${n}) : ${texte} ; le reste tel que proposé.`;

/**
 * Historique d'épreuve : #1, reprise une fois, consignée par #2, trois points hors plan ; une fusion d'une autre
 * branche et un commit direct, qui ne comptent pas ; #3, consignée par #4, sur une ligne qui ne dit pas son nombre ;
 * #5, sans consignation.
 */
function historique() {
  const d = temporaire('historique');
  git(d, 'init', '-q', '-b', 'principale');
  for (let k = 0; k < ARBITRE.length; k += 2) git(d, 'config', ARBITRE[k], ARBITRE[k + 1]);
  commiter(d, '2026-11-01T08:00:00', 'Départ', '# Journal des modifications\n');
  pullRequest(d, 1, 'spec/a', [['2026-11-02T09:00:00', 'spec(a): version 1.0.0'], ['2026-11-02T10:00:00', 'spec(a): reprise']], '2026-11-02T11:00:00');
  pullRequest(d, 2, 'docs/ratification-1', [['2026-11-02T12:00:00', 'docs(changelog): décisions de la pull request n° 1 ratifiées', ratifiees(1, 'les trois points au-delà du plan, un, deux et trois')]], '2026-11-02T13:30:00');
  pullRequest(d, 0, 'essai', [['2026-11-03T08:00:00', 'essai']], '2026-11-03T08:30:00', 'Merge branch \'essai\'');
  commiter(d, '2026-11-03T09:00:00', 'correction directe');
  pullRequest(d, 3, 'spec/b', [['2026-11-04T09:00:00', 'spec(b): version 1.0.0']], '2026-11-04T09:30:00');
  pullRequest(d, 4, 'docs/ratification-3', [['2026-11-04T10:00:00', 'docs(changelog): décisions de la pull request n° 3 ratifiées', ratifiees(3, 'la rédaction de la section 10')]], '2026-11-04T12:30:00');
  pullRequest(d, 5, 'spec/c', [['2026-11-05T09:00:00', 'spec(c): version 1.0.0']], '2026-11-05T10:00:00');
  return d;
}

test('D13 : le dépôt s\'observe dans son historique Git et son CHANGELOG, hors ligne : délais, reprises, consignations et points hors plan par pull request, sans rien écrire', () => {
  const d = historique();
  const r = observerDepot({ depot: d });
  assert.deepStrictEqual([r.erreurs, r.avertissements, r.depuis], [[], [], null]);
  assert.deepStrictEqual(r.pullRequests, [
    { pr: 1, branche: 'spec/a', fusion: '2026-11-02T11:00:00Z', commits: 2, reprises: 1, delai: 7200, consignation: { pr: 2, fusion: '2026-11-02T13:30:00Z', delai: 9000 }, horsPlan: 3, ratifiee: true },
    { pr: 3, branche: 'spec/b', fusion: '2026-11-04T09:30:00Z', commits: 1, reprises: 0, delai: 1800, consignation: { pr: 4, fusion: '2026-11-04T12:30:00Z', delai: 10800 }, horsPlan: null, ratifiee: true },
    { pr: 5, branche: 'spec/c', fusion: '2026-11-05T10:00:00Z', commits: 1, reprises: 0, delai: 3600, consignation: null, horsPlan: null, ratifiee: false },
  ], 'les consignations, la fusion d\'une autre branche et le commit direct ne sont pas des pull requests de plus ; le délai part du plus ancien commit');
  assert.deepStrictEqual(r.resume, {
    pullRequests: 3,
    delai: { mediane: 3600, maximum: 7200 },
    reprises: { pullRequests: 1, commits: 1 },
    horsPlan: { points: 3, mediane: 3, lisibles: 1, lignes: 2 },
    consignation: { nombre: 2, mediane: 9900, maximum: 10800, enAttente: [5] },
    refusCi: 'non mesurés',
  });
  assert.equal(git(d, 'status', '--porcelain'), '', 'rien d\'écrit dans l\'arbre de travail');
  assert.ok(!existsSync(join(d, '.git', 'agent2prompt')), 'ni magasin, ni journal');
  assert.match(observerDepot({ depot: temporaire('hors-git') }).erreurs[0], /historique Git illisible dans .* : un clone du dépôt est attendu/);
});

test('D13 : depuis une date, seules comptent les pull requests fusionnées ce jour-là ou après ; une consignation compte pour celle qu\'elle consigne, et la dernière sans consignation est en attente', () => {
  const d = historique();
  const r = observerDepot({ depot: d, depuis: '2026-11-04' });
  assert.deepStrictEqual([r.depuis, r.pullRequests.map((x) => x.pr)], ['2026-11-04', [3, 5]]);
  assert.deepStrictEqual(r.resume.consignation, { nombre: 1, mediane: 10800, maximum: 10800, enAttente: [5] });
  assert.deepStrictEqual(r.resume.horsPlan, { points: 0, mediane: null, lisibles: 0, lignes: 1 }, 'seules comptent les lignes des pull requests retenues');
  const vide = observerDepot({ depot: d, depuis: '2026-11-06' }).resume;
  assert.deepStrictEqual([vide.pullRequests, vide.delai, vide.horsPlan.mediane, vide.consignation], [0, { mediane: null, maximum: null }, null, { nombre: 0, mediane: null, maximum: null, enAttente: [] }]);
  // Consignée à son tour, #5 n'est plus en attente, et sa consignation ne compte pas comme une pull request de plus.
  pullRequest(d, 6, 'docs/ratification-5', [['2026-11-05T10:30:00', 'docs(changelog): décisions de la pull request n° 5 ratifiées', ratifiees(5, 'aucun point au-delà du plan')]], '2026-11-05T11:00:00');
  const apres = observerDepot({ depot: d });
  assert.deepStrictEqual([apres.resume.pullRequests, apres.resume.consignation.enAttente, apres.pullRequests.at(-1).consignation, apres.pullRequests.at(-1).horsPlan], [3, [], { pr: 6, fusion: '2026-11-05T11:00:00Z', delai: 3600 }, 0]);
  // Une pull request fusionnée après la dernière consignée attend ; un dépôt qui ne consigne pas n'a rien en attente.
  pullRequest(d, 7, 'spec/d', [['2026-11-06T09:00:00', 'spec(d): version 1.0.0']], '2026-11-06T09:10:00');
  assert.deepStrictEqual(observerDepot({ depot: d }).resume.consignation.enAttente, [7]);
  const sans = temporaire('sans-consignation');
  git(sans, 'init', '-q', '-b', 'principale');
  for (let k = 0; k < ARBITRE.length; k += 2) git(sans, 'config', ARBITRE[k], ARBITRE[k + 1]);
  commiter(sans, '2026-11-01T08:00:00', 'Départ');
  pullRequest(sans, 1, 'spec/a', [['2026-11-02T09:00:00', 'spec(a): version 1.0.0']], '2026-11-02T09:05:00');
  assert.deepStrictEqual(observerDepot({ depot: sans }).resume.consignation, { nombre: 0, mediane: null, maximum: null, enAttente: [] });
});

test('D13 : un nombre de points hors plan que sa ligne ne dit pas reste inconnu, hors des comptes ; les refus de la CI sont non mesurés', () => {
  const lus = [
    ['les huit points au-delà du plan, un, deux', 8], ['les quatre précisions apparues à la réalisation', 4], ['les dix-sept points au-delà du plan', 17], ['les 12 points au-delà du plan', 12],
    ['le point au-delà du plan, un seul', 1], ['aucun point au-delà du plan', 0], ['la rédaction de la section 10', null], ['les nombreux points au-delà du plan', null], ['les vingt et un points', null], ['noms sans préfixe', null],
  ];
  for (const [texte, attendu] of lus) assert.equal(pointsHorsPlan(texte), attendu, texte);
  const d = historique();
  const r = observerDepot({ depot: d });
  assert.deepStrictEqual([r.pullRequests[1].horsPlan, r.resume.horsPlan, r.resume.refusCi], [null, { points: 3, mediane: 3, lisibles: 1, lignes: 2 }, 'non mesurés']);
  // Une ligne plus récente, en tête du CHANGELOG, dit le nombre : c'est elle qui compte.
  writeFileSync(join(d, 'CHANGELOG.md'), `${ratifiees(3, 'les deux points au-delà du plan')}\n${readFileSync(join(d, 'CHANGELOG.md'), 'utf8')}`);
  assert.deepStrictEqual(observerDepot({ depot: d }).resume.horsPlan, { points: 5, mediane: 3, lisibles: 2, lignes: 2 });
  // Sans CHANGELOG, aucune ligne : rien n'est ratifié, rien ne se devine.
  rmSync(join(d, 'CHANGELOG.md'));
  assert.deepStrictEqual(observerDepot({ depot: d }).resume.horsPlan, { points: 0, mediane: null, lisibles: 0, lignes: 0 });
});

test('D13 : la commande depot rend ses comptes en six lignes, ou en JSON, sur l\'historique seul ; une date mal formée est refusée, un clone superficiel signalé', () => {
  const d = historique();
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: d };
  assert.deepStrictEqual(lancer(contexte, 'depot'), {
    code: 0,
    sortie: [
      'dépôt : 3 pull requests fusionnées, hors consignations',
      '  délai du premier commit à la fusion : médiane 1,0 h, maximum 2,0 h',
      '  reprises : 1 pull request reprise, 1 commit de plus',
      '  points hors plan ratifiés : 3, médiane 3, lus sur 1 des 2 lignes « Décisions ratifiées »',
      '  consignations : 2, délai médian 2,8 h, maximum 3,0 h ; en attente : #5',
      '  refus de la CI : non mesurés, aucun export observatoire/ci/controles.json dans le clone',
    ].join('\n'),
    erreur: '',
  });
  assert.match(lancer(contexte, 'depot', '--depuis', '2026-11-06').sortie, /^dépôt : 0 pull request fusionnée depuis le 2026-11-06, hors consignations\n {2}délai du premier commit à la fusion : médiane —, maximum —\n/);
  assert.deepStrictEqual(JSON.parse(lancer(contexte, 'depot', '--json').sortie).resume.consignation.enAttente, [5]);
  assert.equal(lancer(contexte, 'depot', '--depuis').code, 2);
  assert.equal(lancer(contexte, 'depot', '--projet', d).code, 2);
  assert.deepStrictEqual(lancer(contexte, 'depot', '--depuis', '2026-11-4'), { code: 1, sortie: '', erreur: 'REFUS  date « 2026-11-4 » : AAAA-MM-JJ attendu' });
  assert.equal(lancer({ ...contexte, depot: temporaire('hors-git') }, 'depot').code, 1);
  assert.ok(!existsSync(contexte.magasin), 'le magasin n\'est pas créé');
  const superficiel = join(temporaire('superficiel'), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(d).href, superficiel], { stdio: 'ignore' });
  const s = lancer({ ...contexte, depot: superficiel }, 'depot');
  assert.equal(s.code, 0);
  assert.equal(s.erreur, 'ATTENTION  clone superficiel : l\'historique est tronqué, ses comptes aussi');
});

test('D13 : jusqu\'à un commit, les comptes sont ceux de son historique et de son CHANGELOG, et --ligne les écrit en une ligne, celle qu\'un plan cite', () => {
  const d = historique();
  const c3 = git(d, 'rev-parse', 'principale~2').slice(0, 7);
  const r = observerDepot({ depot: d, jusqua: c3 });
  assert.deepStrictEqual([r.erreurs, r.jusqua, r.pullRequests.map((x) => x.pr)], [[], c3, [1, 3]], 'les fusions jusqu\'à celle de #3 ; #4, qui la consigne, vient après');
  assert.deepStrictEqual(r.resume, {
    pullRequests: 2,
    delai: { mediane: 4500, maximum: 7200 },
    reprises: { pullRequests: 1, commits: 1 },
    horsPlan: { points: 3, mediane: 3, lisibles: 1, lignes: 1 },
    consignation: { nombre: 1, mediane: 9000, maximum: 9000, enAttente: [3] },
    refusCi: 'non mesurés',
  }, 'le CHANGELOG du commit, sans la ligne que #4 ajoute ensuite');
  const ligne = '2 pull requests, délai médian 1,3 h, maximum 2,0 h ; 1 reprise, 1 commit de plus ; 3 points hors plan, médiane 3, lus sur 1 des 1 ligne ; 1 consignation, délai médian 2,5 h, maximum 2,5 h ; en attente : n° 3';
  assert.equal(ligneDesComptes(r.resume), ligne);
  assert.equal(ligneDesComptes(observerDepot({ depot: d, jusqua: c3, depuis: '2026-11-06' }).resume), '0 pull request, délai médian —, maximum — ; 0 reprise, 0 commit de plus ; 0 point hors plan, lus sur 0 des 0 ligne ; 0 consignation, délai médian —, maximum — ; en attente : aucune');
  // L'arbre de travail ne change rien aux comptes d'un commit ; son empreinte entière les donne aussi.
  writeFileSync(join(d, 'CHANGELOG.md'), `${ratifiees(3, 'les deux points au-delà du plan')}\n${readFileSync(join(d, 'CHANGELOG.md'), 'utf8')}`);
  assert.deepStrictEqual(observerDepot({ depot: d, jusqua: c3 }).resume, r.resume);
  git(d, 'checkout', '-q', '--', 'CHANGELOG.md');
  assert.deepStrictEqual(observerDepot({ depot: d, jusqua: git(d, 'rev-parse', 'principale~2') }).resume, r.resume);
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: d };
  assert.deepStrictEqual(lancer(contexte, 'depot', '--jusqua', c3, '--ligne'), { code: 0, sortie: `- Comptes lus avant le plan (commit \`${c3}\`) : ${ligne}`, erreur: '' });
  assert.match(lancer(contexte, 'depot', '--jusqua', c3).sortie, new RegExp(`^dépôt : 2 pull requests fusionnées jusqu'au commit ${c3}, hors consignations\n`));
  const tete = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  assert.match(lancer(contexte, 'depot', '--ligne').sortie, new RegExp(`^- Comptes lus avant le plan \\(commit \`${tete}\`\\) : 3 pull requests, `), 'sans --jusqua, à la tête');
  for (const args of [['--ligne', '--json'], ['--ligne', '--depuis', '2026-11-04'], ['--jusqua']]) assert.equal(lancer(contexte, 'depot', ...args).code, 2, args.join(' '));
  assert.deepStrictEqual(lancer(contexte, 'depot', '--jusqua', 'principale'), { code: 1, sortie: '', erreur: 'REFUS  commit « principale » : son empreinte, de 7 à 40 chiffres hexadécimaux' });
  assert.deepStrictEqual(lancer(contexte, 'depot', '--jusqua', 'abcdef1'), { code: 1, sortie: '', erreur: `REFUS  commit abcdef1 introuvable dans l'historique de ${d}` });
  // Un clone superficiel donnerait des comptes faux : la ligne ne s'y écrit pas.
  const superficiel = join(temporaire('superficiel'), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(d).href, superficiel], { stdio: 'ignore' });
  const s = lancer({ ...contexte, depot: superficiel }, 'depot', '--ligne');
  assert.deepStrictEqual([s.code, s.sortie], [1, '']);
  assert.match(s.erreur, /^REFUS {2}clone superficiel : .* ; la ligne qu'un plan cite demande l'historique entier$/);
  assert.ok(!existsSync(contexte.magasin), 'le magasin n\'est pas créé');
});

/** Un CHANGELOG à sections, de la plus récente à la plus ancienne : chacune, son titre daté, puis ses lignes. */
const journalDesPlans = (...sections) => `# Journal des modifications\n\n## Passage au troisième ordre\n\n${sections.map(([titre, ...lignes]) => `### ${titre}\n\n${lignes.join('\n')}\n`).join('\n')}`;
const planDuJalon = (j) => `- Décisions ratifiées avant la rédaction (plan du jalon ${j}) : ${j}1, (a).`;
const comptesLus = (commit, texte) => `- Comptes lus avant le plan (commit \`${commit}\`) : ${texte}`;
/** Récrit le CHANGELOG et le commite, à la date dite ; un autre fichier, s'il est nommé. */
const recrire = (d, iso, message, texte, fichier = 'CHANGELOG.md') => {
  writeFileSync(join(d, fichier), texte);
  git(d, 'add', fichier);
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: d, env: datee(iso), stdio: 'ignore' });
};

test('D13 : chaque plan cite les comptes lus avant lui, recalculés à l\'identique au commit cité, un ancêtre de la ligne ; sans effet rétroactif ; sans historique, rien ne se recalcule', () => {
  const d = historique();
  const c = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  const ligne = ligneDesComptes(observerDepot({ depot: d, jusqua: c }).resume);
  const ancien = ['2026-11-05 : plan du jalon A', planDuJalon('A')];
  const avecComptes = journalDesPlans(['2026-11-06 : plan du jalon B', planDuJalon('B'), comptesLus(c, ligne)], ancien);
  const chemin = join(d, 'CHANGELOG.md');
  // Sans aucune ligne de comptes, rien n'est exigé : le plan A, d'avant la règle, n'en a pas.
  writeFileSync(chemin, journalDesPlans(ancien));
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: d }), { erreurs: [], lignes: 0, verifie: true });
  // Pas encore commitée, la ligne se rapporte à la branche courante ; commitée, au commit qui l'écrit.
  writeFileSync(chemin, avecComptes);
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: d }), { erreurs: [], lignes: 1, verifie: true }, 'le plan A, plus ancien que la première ligne, n\'est pas soumis');
  git(d, 'checkout', '-q', '-b', 'spec/plan-b');
  recrire(d, '2026-11-06T09:00:00', 'spec(b): plan B', avecComptes);
  git(d, 'checkout', '-q', 'principale');
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', 'Merge pull request #6 from Epreuve/spec/plan-b', 'spec/plan-b'], { cwd: d, env: datee('2026-11-06T10:00:00'), stdio: 'ignore' });
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: d }), { erreurs: [], lignes: 1, verifie: true });
  const erreursDe = (texte) => {
    writeFileSync(chemin, texte);
    const r = controlerComptesDesPlans({ depot: d });
    git(d, 'checkout', '-q', '--', 'CHANGELOG.md');
    return r.erreurs;
  };
  // Des comptes altérés : la ligne recalculée est rendue.
  const alteres = erreursDe(avecComptes.replace(ligne, ligne.replace('3 pull requests', '4 pull requests')));
  assert.deepStrictEqual(alteres.length, 1);
  assert.match(alteres[0], new RegExp(`^CHANGELOG, « 2026-11-06 : plan du jalon B » : les comptes cités diffèrent de ceux de l'historique au commit ${c} ; recalculés : 3 pull requests, `));
  // Un commit d'une autre branche, jamais fusionnée, n'est pas un ancêtre.
  git(d, 'checkout', '-q', '-b', 'ailleurs', 'principale~1');
  recrire(d, '2026-11-07T08:00:00', 'ailleurs', 'autre\n', 'autre.txt');
  const etranger = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  git(d, 'checkout', '-q', 'principale');
  assert.deepStrictEqual(erreursDe(avecComptes.replace(`commit \`${c}\``, `commit \`${etranger}\``)), [`CHANGELOG, « 2026-11-06 : plan du jalon B » : le commit ${etranger} n'est pas un ancêtre de la branche courante : les comptes se lisent avant le plan, sur son historique`]);
  assert.deepStrictEqual(erreursDe(avecComptes.replace(`commit \`${c}\``, 'commit `principale`')), ['CHANGELOG, « 2026-11-06 : plan du jalon B » : commit « principale », son empreinte, de 7 à 40 chiffres hexadécimaux']);
  // Fusionné après la ligne qui le cite, un commit est un ancêtre de la branche, pas de la ligne : les comptes n'ont pas été lus avant elle.
  const apres = journalDesPlans(['2026-11-07 : plan du jalon C', planDuJalon('C'), comptesLus(etranger, ligne)], ['2026-11-06 : plan du jalon B', planDuJalon('B'), comptesLus(c, ligne)], ancien);
  recrire(d, '2026-11-07T09:00:00', 'spec(c): plan C', apres);
  const auteur = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', 'Merge branch \'ailleurs\'', 'ailleurs'], { cwd: d, env: datee('2026-11-07T09:30:00'), stdio: 'ignore' });
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: d }).erreurs, [`CHANGELOG, « 2026-11-07 : plan du jalon C » : le commit ${etranger} n'est pas un ancêtre du commit qui écrit la ligne, ${auteur} : les comptes se lisent avant le plan, sur son historique`]);
  recrire(d, '2026-11-07T10:00:00', 'retour', avecComptes);
  // Après la première ligne, chaque plan a la sienne, une seule ; une ligne de comptes demande son plan.
  const sansComptes = erreursDe(journalDesPlans(['2026-11-07 : plan du jalon C', planDuJalon('C')], ['2026-11-06 : plan du jalon B2', planDuJalon('B2')], ['2026-11-06 : plan du jalon B', planDuJalon('B'), comptesLus(c, ligne)], ['2026-11-06 : plan du jalon B0', planDuJalon('B0')], ancien));
  assert.deepStrictEqual(sansComptes, [
    'CHANGELOG, « 2026-11-07 : plan du jalon C » : un plan ratifié sans ses comptes lus avant lui ; « observatoire.mjs depot --jusqua <commit> --ligne » les écrit',
    'CHANGELOG, « 2026-11-06 : plan du jalon B2 » : un plan ratifié sans ses comptes lus avant lui ; « observatoire.mjs depot --jusqua <commit> --ligne » les écrit',
  ], 'le même jour, la section au-dessus de la première ligne est soumise, celle d\'en dessous ne l\'est pas');
  assert.deepStrictEqual(erreursDe(journalDesPlans(['2026-11-06 : plan du jalon B', planDuJalon('B'), comptesLus(c, ligne), comptesLus(c, ligne)], ancien)), ['CHANGELOG, « 2026-11-06 : plan du jalon B » : 2 lignes « Comptes lus avant le plan », une seule attendue']);
  assert.deepStrictEqual(erreursDe(journalDesPlans(['2026-11-06 : correctif', comptesLus(c, ligne)], ancien)), ['CHANGELOG, « 2026-11-06 : correctif » : des comptes lus avant un plan, sans plan ratifié dans la section']);
  // Sans historique Git, rien ne se recalcule, sans erreur ; un clone superficiel est refusé.
  const copie = temporaire('sans-historique');
  writeFileSync(join(copie, 'CHANGELOG.md'), avecComptes.replace(ligne, 'des comptes faux'));
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: copie }), { erreurs: [], lignes: 1, verifie: false });
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: temporaire('sans-changelog') }), { erreurs: [], lignes: 0, verifie: true });
  const superficiel = join(temporaire('superficiel'), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(d).href, superficiel], { stdio: 'ignore' });
  assert.deepStrictEqual(controlerComptesDesPlans({ depot: superficiel }), { erreurs: ['clone superficiel : l\'historique est tronqué, les comptes lus avant les plans ne se recalculent pas ; extraire l\'historique entier'], lignes: 1, verifie: false });
});

// ---- D13.INV-9 : le débit des jalons ----

const pointsDeclares = (mot) => `- Points hors plan : ${mot}, à ratifier par la fusion.`;
const PLAN_REVISE_EPREUVE = '- Plan révisé avant la fusion : la pull request garde ses deux parties, ratifié par le développeur.';
/** Des lignes de texte numérotées, le contenu d'un fichier d'épreuve. */
const lignesDe = (n) => `${Array.from({ length: n }, (_, k) => `ligne ${k + 1}`).join('\n')}\n`;
/** Écrit des fichiers et les commite, à la date dite, sur la branche courante. */
const commiterFichiers = (d, iso, message, fichiers) => {
  for (const [chemin, texte] of Object.entries(fichiers)) {
    mkdirSync(dirname(join(d, chemin)), { recursive: true });
    writeFileSync(join(d, chemin), texte);
    git(d, 'add', chemin);
  }
  execFileSync('git', ['commit', '-q', '-m', message], { cwd: d, env: datee(iso), stdio: 'ignore' });
};
/** Un dépôt d'épreuve dont la branche principale consigne un plan, sans déclaration. */
function depotDesJalons() {
  const d = temporaire('jalons');
  git(d, 'init', '-q', '-b', 'principale');
  for (let k = 0; k < ARBITRE.length; k += 2) git(d, 'config', ARBITRE[k], ARBITRE[k + 1]);
  commiterFichiers(d, '2026-12-01T08:00:00', 'Départ', { 'CHANGELOG.md': journalDesPlans(['2026-12-01 : plan du jalon A', planDuJalon('A')]) });
  return d;
}
const ANCIEN = ['2026-12-01 : plan du jalon A', planDuJalon('A')];

test('D13 : une pull request de jalon se contrôle contre sa base : ses points hors plan déclarés, ses lignes relisibles hors des fichiers générés et archivés ; au-delà du plafond, un plan révisé avant la fusion ; sans déclaration, refusée', () => {
  assert.deepStrictEqual(PLAFOND, { points: 10, lignes: 2000 });
  const numstat = ['3\t1\tspecs/a/SKILL.md', '-\t-\tdocs/image.png', '500\t0\ttransmissions/a-1.0.0.md', '40\t0\tspecs/a/archives/SKILL-v1.0.0.md', '7\t0\tarchives/EVOLUTION-v1.0.0.md',
    '9\t9\tglossaire.md', '12\t0\tobservatoire/ci/controles.json', '80\t0\tspecs/b/exemples/arbre/transmissions/b-1.0.0.md', '2\t2\tspecs/a/{x.md => y.md}', ''];
  assert.equal(lignesRelisibles(numstat.join('\n')), 8, 'seuls le point d\'entrée et le fichier renommé se relisent');
  const d = depotDesJalons();
  const base = () => git(d, 'merge-base', 'principale', 'HEAD').slice(0, 7);
  const duJournal = () => git(d, 'diff', '--numstat', git(d, 'merge-base', 'principale', 'HEAD'), 'HEAD', '--', 'CHANGELOG.md').split('\t').slice(0, 2).reduce((s, n) => s + Number(n), 0);
  const brancher = (nom, iso, fichiers) => {
    git(d, 'checkout', '-q', '-b', nom, 'principale');
    commiterFichiers(d, iso, `spec: ${nom}`, fichiers);
    return controlerPullRequest({ depot: d, base: 'principale' });
  };
  const jalon = (titre, ...lignes) => journalDesPlans([titre, planDuJalon(titre.slice(-1)), ...lignes], ANCIEN);
  // Trois points déclarés ; les fichiers générés, archivés, le glossaire et l'export de la CI ne se relisent pas.
  const b = brancher('spec/b', '2026-12-02T09:00:00', {
    'CHANGELOG.md': jalon('2026-12-02 : plan du jalon B', pointsDeclares('trois')), 'specs/b/SKILL.md': lignesDe(40),
    'transmissions/b-1.0.0.md': lignesDe(5000), 'specs/b/archives/SKILL-v0.9.0.md': lignesDe(3000), 'glossaire.md': lignesDe(2500), 'observatoire/ci/controles.json': lignesDe(2200),
  });
  const lignesB = 40 + duJournal();
  assert.deepStrictEqual(b, { erreurs: [], bilan: { base: base(), jalons: ['2026-12-02 : plan du jalon B'], points: 3, lignes: lignesB, revise: false } });
  // La base avance : seule compte la pull request, du point où elle la quitte.
  git(d, 'checkout', '-q', 'principale');
  commiterFichiers(d, '2026-12-02T10:00:00', 'correctif d\'ailleurs', { 'specs/c/SKILL.md': lignesDe(3000) });
  git(d, 'checkout', '-q', 'spec/b');
  assert.equal(controlerPullRequest({ depot: d, base: 'principale' }).bilan.lignes, lignesB);
  const auDela = (points, lignes) => `pull request de jalon au-delà du plafond, ${points} points hors plan et ${lignes} lignes relisibles pour 10 et 2000 au plus : la scinder, ou réviser son plan avant la fusion, une ligne « - Plan révisé avant la fusion : … » dans sa section (EVOLUTION.md, EV37)`;
  // Au-delà, par ses points.
  const c = brancher('spec/c', '2026-12-03T09:00:00', { 'CHANGELOG.md': jalon('2026-12-03 : plan du jalon C', pointsDeclares('onze')), 'specs/c/outil.mjs': lignesDe(10) });
  assert.deepStrictEqual(c.erreurs, [auDela(11, 10 + duJournal())]);
  // Au-delà, par ses lignes ; puis son plan révisé avant la fusion.
  const dd = brancher('spec/d', '2026-12-04T09:00:00', { 'CHANGELOG.md': jalon('2026-12-04 : plan du jalon D', pointsDeclares('2')), 'specs/d/outil.mjs': lignesDe(2100) });
  assert.deepStrictEqual(dd.erreurs, [auDela(2, 2100 + duJournal())]);
  commiterFichiers(d, '2026-12-04T10:00:00', 'docs: plan D révisé', { 'CHANGELOG.md': jalon('2026-12-04 : plan du jalon D', pointsDeclares('2'), PLAN_REVISE_EPREUVE) });
  assert.deepStrictEqual(controlerPullRequest({ depot: d, base: 'principale' }), { erreurs: [], bilan: { base: base(), jalons: ['2026-12-04 : plan du jalon D'], points: 2, lignes: 2100 + duJournal(), revise: true } });
  // Au-delà par ses lignes, d'un seul point : le compte s'accorde, au singulier.
  const g = brancher('spec/g', '2026-12-04T11:00:00', { 'CHANGELOG.md': jalon('2026-12-04 : plan du jalon G', pointsDeclares('un')), 'specs/g/outil.mjs': lignesDe(2100) });
  assert.deepStrictEqual(g.erreurs, [`pull request de jalon au-delà du plafond, 1 point hors plan et ${2100 + duJournal()} lignes relisibles pour 10 et 2000 au plus : la scinder, ou réviser son plan avant la fusion, une ligne « - Plan révisé avant la fusion : … » dans sa section (EVOLUTION.md, EV37)`]);
  // Sans déclaration, ou d'un nombre illisible, une pull request de jalon est refusée.
  const sansDeclaration = 'CHANGELOG, « 2026-12-05 : plan du jalon E » : une pull request de jalon déclare ses points hors plan, une ligne « - Points hors plan : N », d\'un nombre en lettres ou en chiffres (EVOLUTION.md, EV37)';
  assert.deepStrictEqual(brancher('spec/e', '2026-12-05T09:00:00', { 'CHANGELOG.md': jalon('2026-12-05 : plan du jalon E'), 'specs/e/outil.mjs': lignesDe(10) }).erreurs, [sansDeclaration]);
  commiterFichiers(d, '2026-12-05T10:00:00', 'docs: E', { 'CHANGELOG.md': jalon('2026-12-05 : plan du jalon E', pointsDeclares('beaucoup')) });
  assert.deepStrictEqual(controlerPullRequest({ depot: d, base: 'principale' }).erreurs, [sansDeclaration]);
  // Sans plan ratifié dans ses lignes, une pull request n'est pas de jalon : aucun plafond, quelle que soit sa taille.
  const consignation = journalDesPlans(['2026-12-01 : plan du jalon A', planDuJalon('A'), ratifiees(1, 'les deux points au-delà du plan')]);
  assert.deepStrictEqual(brancher('docs/ratification-1', '2026-12-06T09:00:00', { 'CHANGELOG.md': consignation, 'specs/f/outil.mjs': lignesDe(3000) }), {
    erreurs: [], bilan: { base: base(), jalons: [], points: null, lignes: 3000 + duJournal(), revise: false },
  });
  // Une base introuvable, ou qui n'est pas une révision, est refusée.
  assert.deepStrictEqual(controlerPullRequest({ depot: d, base: 'inexistante' }), { erreurs: ['base inexistante : introuvable, ou sans ancêtre commun avec HEAD ; l\'historique entier est attendu'], bilan: null });
  assert.deepStrictEqual(controlerPullRequest({ depot: d, base: '--all' }), { erreurs: ['base « --all » : une révision attendue, comme origin/main ou une empreinte'], bilan: null });
});

test('D13 : la consignation d\'une section qui déclare ses points hors plan en ratifie le même nombre ; la ligne des comptes nomme alors les pull requests de jalon au-delà du plafond, sinon elle ne change pas', () => {
  const ici = temporaire('plafonds');
  const erreursDe = (...sections) => {
    writeFileSync(join(ici, 'CHANGELOG.md'), journalDesPlans(...sections, ANCIEN));
    return controlerPlafonds({ depot: ici });
  };
  const titre = '2026-12-03 : plan du jalon B';
  const ou = `CHANGELOG, « ${titre} »`;
  assert.deepStrictEqual(controlerPlafonds({ depot: temporaire('sans-changelog') }), { erreurs: [], declarees: 0 });
  assert.deepStrictEqual(erreursDe(), { erreurs: [], declarees: 0 }, 'aucune section ne déclare : rien n\'est exigé');
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf')]), { erreurs: [], declarees: 1 }, 'pas encore consignée');
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf'), ratifiees(7, 'les neuf points au-delà du plan, un, deux')]), { erreurs: [], declarees: 1 });
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf'), ratifiees(7, 'les huit points au-delà du plan')]).erreurs, [`${ou} : la consignation de la pull request n° 7 ratifie 8 points hors plan, la section en déclare 9 (EVOLUTION.md, EV37)`]);
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf'), ratifiees(7, 'le point au-delà du plan')]).erreurs, [`${ou} : la consignation de la pull request n° 7 ratifie 1 point hors plan, la section en déclare 9 (EVOLUTION.md, EV37)`]);
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf'), ratifiees(7, 'la rédaction de la section 10')]).erreurs, [`${ou} : la consignation de la pull request n° 7 ne dit pas le nombre des points qu'elle ratifie, la section en déclare 9 (EVOLUTION.md, EV37)`]);
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('neuf'), pointsDeclares('neuf')]).erreurs, [`${ou} : 2 lignes « Points hors plan », une seule attendue`]);
  assert.deepStrictEqual(erreursDe([titre, planDuJalon('B'), pointsDeclares('beaucoup')]).erreurs, [`${ou} : « Points hors plan : beaucoup », un nombre en lettres ou en chiffres attendu`]);
  assert.deepStrictEqual(erreursDe(['2026-12-03 : correctif', pointsDeclares('deux')]).erreurs, ['CHANGELOG, « 2026-12-03 : correctif » : des points hors plan déclarés, sans plan ratifié dans la section']);
  // Les comptes : #1, de jalon, déclarée, au-delà par ses lignes, consignée par #2 ; #3, de jalon, déclarée, sous le plafond, consignée par #4.
  const d = depotDesJalons();
  const avant = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  const fusionner = (n, branche, iso, fichiers, fusion) => {
    git(d, 'checkout', '-q', '-b', branche, 'principale');
    commiterFichiers(d, iso, `spec: ${branche}`, fichiers);
    git(d, 'checkout', '-q', 'principale');
    execFileSync('git', ['merge', '-q', '--no-ff', '-m', `Merge pull request #${n} from Epreuve/${branche}`, branche], { cwd: d, env: datee(fusion), stdio: 'ignore' });
  };
  const sectionB = ['2026-12-02 : plan du jalon B', planDuJalon('B'), pointsDeclares('un')];
  fusionner(1, 'spec/b', '2026-12-02T09:00:00', { 'CHANGELOG.md': journalDesPlans(sectionB, ANCIEN), 'specs/b/outil.mjs': lignesDe(2100) }, '2026-12-02T10:00:00');
  const lignes1 = lignesRelisibles(git(d, 'diff', '--numstat', '-M', 'HEAD^1', 'HEAD'));
  fusionner(2, 'docs/ratification-1', '2026-12-02T11:00:00', { 'CHANGELOG.md': journalDesPlans([...sectionB, ratifiees(1, 'le point au-delà du plan')], ANCIEN) }, '2026-12-02T12:00:00');
  const sectionC = ['2026-12-03 : plan du jalon C', planDuJalon('C'), pointsDeclares('deux')];
  fusionner(3, 'spec/c', '2026-12-03T09:00:00', { 'CHANGELOG.md': journalDesPlans(sectionC, [...sectionB, ratifiees(1, 'le point au-delà du plan')], ANCIEN), 'specs/c/outil.mjs': lignesDe(30) }, '2026-12-03T10:00:00');
  fusionner(4, 'docs/ratification-3', '2026-12-03T11:00:00', { 'CHANGELOG.md': journalDesPlans([...sectionC, ratifiees(3, 'les deux points au-delà du plan')], [...sectionB, ratifiees(1, 'le point au-delà du plan')], ANCIEN) }, '2026-12-03T12:00:00');
  assert.ok(lignes1 > 2100, `${lignes1} lignes relisibles pour #1`);
  const r = observerDepot({ depot: d });
  assert.deepStrictEqual(r.resume.plafond, { declarees: 2, auDela: [{ pr: 1, points: 1, lignes: lignes1, revise: false }] });
  assert.match(ligneDesComptes(r.resume), / ; en attente : aucune ; au-delà du plafond : n° 1$/);
  assert.deepStrictEqual(controlerPlafonds({ depot: d }), { erreurs: [], declarees: 2 });
  // La commande depot le dit en une ligne, ses comptes accordés : « 1 point ».
  const cli = lancer({ magasin: join(temporaire('magasin-plafond'), MAGASIN), depot: d }, 'depot');
  assert.equal(cli.sortie.split('\n').at(-1), `  plafond des jalons, 10 points hors plan et 2000 lignes relisibles : 2 pull requests déclarées et consignées ; au-delà : #1, 1 point, ${lignes1} lignes`);
  // Avant toute déclaration, la ligne et le résumé ne changent pas : les plans d'avant se recalculent à l'identique.
  const r0 = observerDepot({ depot: d, jusqua: avant });
  assert.ok(!('plafond' in r0.resume));
  assert.equal(ligneDesComptes(r0.resume), '0 pull request, délai médian —, maximum — ; 0 reprise, 0 commit de plus ; 0 point hors plan, lus sur 0 des 0 ligne ; 0 consignation, délai médian —, maximum — ; en attente : aucune');
  // Déclarée mais pas encore consignée, une pull request ne se compte pas encore.
  const fusion3 = git(d, 'rev-parse', 'HEAD~1').slice(0, 7);
  assert.deepStrictEqual(observerDepot({ depot: d, jusqua: fusion3 }).resume.plafond, { declarees: 1, auDela: [{ pr: 1, points: 1, lignes: lignes1, revise: false }] });
});

// ---- D13.INV-10 : les correctifs de références ----

/** Le manifeste d'une spécification d'épreuve ; `autres`, ses autres champs, comme son journal à part. */
const manifesteEpreuve = (nom, version, references = [], precedentes = [], autres = {}) => `${JSON.stringify({ name: nom, version, references, previousVersions: precedentes, ...autres }, null, 2)}\n`;
/** Le point d'entrée d'une spécification d'épreuve, son journal en dernier, l'entrée la plus récente en tête. */
const pointEpreuve = (nom, version, corps, journal) => `---\nname: ${nom}\nversion: ${version}\n---\n\n# ${nom}, version ${version}\n\n${corps}\n\n## Journal\n\n${journal.join('\n\n')}\n`;
const ENTREE_A = '**1.0.0** (2026-12-01) : création.';
const POINT_A = pointEpreuve('a', '1.0.0', 'Reprend b 1.0.0 (`b:D1.INV-1`).', [ENTREE_A]);
const POINT_B = pointEpreuve('b', '1.0.0', '- **D1.INV-1** : la règle de b.', ['**1.0.0** (2026-12-01) : création.']);
const outilDeA = (b, empreinte, analyseur) => `Empreinte de l'outil de b ${b} : \`${empreinte}\`.\nAnalyseur ${analyseur}.\n`;
/** Un dépôt d'épreuve : b, que a référence, chacun en 1.0.0, sur la branche principale. */
function depotDesReferences() {
  const d = depotDesJalons();
  commiterFichiers(d, '2026-12-01T09:00:00', 'Spécifications', {
    'specs/b/manifest.json': manifesteEpreuve('b', '1.0.0'),
    'specs/b/SKILL.md': POINT_B,
    'specs/a/manifest.json': manifesteEpreuve('a', '1.0.0', [{ name: 'b', version: '1.0.0' }]),
    'specs/a/SKILL.md': POINT_A,
    'specs/a/modules/outil/SKILL.md': outilDeA('1.0.0', 'a'.repeat(64), '2.1.2'),
  });
  return d;
}
/** b 1.1.0, une version qui change une règle. */
const VERSION_B = {
  'specs/b/manifest.json': manifesteEpreuve('b', '1.1.0', [], [{ version: '1.0.0', file: 'archives/SKILL-v1.0.0.md' }]),
  'specs/b/archives/SKILL-v1.0.0.md': POINT_B,
  'specs/b/SKILL.md': pointEpreuve('b', '1.1.0', '- **D1.INV-1** : la règle de b.\n- **D1.INV-2** : une règle nouvelle.', ['**1.1.0** (2026-12-02) : D1.INV-2.', '**1.0.0** (2026-12-01) : création.']),
};
/** a 1.0.1, qui suit b 1.1.0 : sa version, sa référence, une empreinte ; ou, par ses options, un peu plus. */
const cascadeDeA = ({ entree = 'correctif de références, b 1.1.0.', prose = 'Reprend b 1.1.0 (`b:D1.INV-1`).', analyseur = '2.1.2' } = {}) => ({
  'specs/a/manifest.json': manifesteEpreuve('a', '1.0.1', [{ name: 'b', version: '1.1.0' }], [{ version: '1.0.0', file: 'archives/SKILL-v1.0.0.md' }]),
  'specs/a/archives/SKILL-v1.0.0.md': POINT_A,
  'specs/a/SKILL.md': pointEpreuve('a', '1.0.1', prose, [`**1.0.1** (2026-12-02) : ${entree}`, ENTREE_A]),
  'specs/a/modules/outil/SKILL.md': outilDeA('1.1.0', 'b'.repeat(64), analyseur),
});
const TITRE_B = '2026-12-02 : plan du jalon B';
const sectionDeB = (...lignes) => ({ 'CHANGELOG.md': journalDesPlans([TITRE_B, planDuJalon('B'), pointsDeclares('aucun'), ...lignes], ANCIEN) });

test('D13 : un correctif de références se certifie contre la base de sa pull request : ses fichiers ne changent que par sa version, par celles qu\'il monte et par des empreintes ; son journal le dit et sa section le nomme ; sinon, refusé', () => {
  const d = depotDesReferences();
  const base = git(d, 'rev-parse', 'principale').slice(0, 7);
  let n = 0;
  const brancher = (fichiers) => {
    git(d, 'checkout', '-q', '-b', `spec/b-${++n}`, 'principale');
    commiterFichiers(d, '2026-12-02T09:00:00', `spec: b, essai ${n}`, fichiers);
    return certifierCascades({ depot: d, base: 'principale' });
  };
  assert.deepStrictEqual(versionsNommees('generateur-skill-ticket 1.9.1, scenario-playwright 1.8.1.'), [{ nom: 'generateur-skill-ticket', version: '1.9.1' }, { nom: 'scenario-playwright', version: '1.8.1' }]);
  assert.equal(versionsNommees('scenario-playwright, 1.8.1'), null);
  // b 1.1.0 change une règle ; a 1.0.1 ne fait que la suivre, se dit correctif de références et sa section le nomme.
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA(), ...sectionDeB('- Cascade : a 1.0.1.') }), {
    erreurs: [], bilan: { base, versions: ['a 1.0.1', 'b 1.1.0'], cascades: ['a 1.0.1'] },
  });
  const EV38 = '(EVOLUTION.md, EV38)';
  // Un correctif de références qui change aussi sa prose, ou une version qu'il ne monte pas, est refusé.
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA({ prose: 'Reprend b 1.1.0 (`b:D1.INV-1`), et davantage.' }), ...sectionDeB('- Cascade : a 1.0.1.') }).erreurs, [
    `a 1.0.1 : se dit correctif de références, mais specs/a/SKILL.md, ligne « Reprend b 1.1.0 (\`b:D1.INV-1\`), et davantage. » changée ${EV38}`,
  ]);
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA({ analyseur: '2.1.3' }), ...sectionDeB('- Cascade : a 1.0.1.') }).erreurs, [
    `a 1.0.1 : se dit correctif de références, mais specs/a/modules/outil/SKILL.md, 2.1.2 devenu 2.1.3, une version qu'elle ne monte pas ${EV38}`,
  ]);
  // Une version qui ne fait que suivre ses références le dit à son journal ; sa section la nomme, et seulement ce que publie la pull request.
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA({ entree: 'correctif, b 1.1.0.' }), ...sectionDeB() }).erreurs, [
    `a 1.0.1 : ne fait que suivre ses références ; son entrée de journal commence par « correctif de références » ${EV38}`,
  ]);
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA(), ...sectionDeB() }).erreurs, [`a 1.0.1 : un correctif de références, que la section de sa pull request nomme, « - Cascade : … » ${EV38}`]);
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA(), ...sectionDeB('- Cascade : a 1.0.1, c 2.0.0.') }).erreurs, [`CHANGELOG : « Cascade » nomme c 2.0.0, que la pull request ne publie pas ${EV38}`]);
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...cascadeDeA(), ...sectionDeB('- Cascade : a.') }).erreurs, [
    'CHANGELOG : « Cascade : a. », des versions « skill X.Y.Z » séparées par des virgules attendues',
    `a 1.0.1 : un correctif de références, que la section de sa pull request nomme, « - Cascade : … » ${EV38}`,
  ]);
  // Une version qui change ses règles n'est pas un correctif de références : rien n'est exigé d'elle.
  assert.deepStrictEqual(brancher({ ...VERSION_B, ...sectionDeB() }), { erreurs: [], bilan: { base, versions: ['b 1.1.0'], cascades: [] } });
  assert.deepStrictEqual(certifierCascades({ depot: d, base: '--all' }), { erreurs: ['base « --all » : une révision attendue, comme origin/main ou une empreinte'], bilan: null });
});

test('D13 : le CHANGELOG nomme les correctifs de références en une ligne par section, chacun marqué au journal de son skill ; la ligne des comptes les compte dès qu\'une section en nomme, sinon elle ne change pas', () => {
  const d = depotDesReferences();
  const avant = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  git(d, 'checkout', '-q', '-b', 'spec/b', 'principale');
  commiterFichiers(d, '2026-12-02T09:00:00', 'spec: b', { ...VERSION_B, ...cascadeDeA(), ...sectionDeB('- Cascade : a 1.0.1.') });
  git(d, 'checkout', '-q', 'principale');
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', 'Merge pull request #1 from Epreuve/spec/b', 'spec/b'], { cwd: d, env: datee('2026-12-02T10:00:00'), stdio: 'ignore' });
  assert.deepStrictEqual(controlerCascades({ depot: temporaire('sans-changelog') }), { erreurs: [], versions: 0, sections: 0 });
  assert.deepStrictEqual(controlerCascades({ depot: d }), { erreurs: [], versions: 1, sections: 1 });
  const ou = `CHANGELOG, « ${TITRE_B} »`;
  const erreursDe = (...lignes) => {
    writeFileSync(join(d, 'CHANGELOG.md'), sectionDeB(...lignes)['CHANGELOG.md']);
    return controlerCascades({ depot: d }).erreurs;
  };
  assert.deepStrictEqual(erreursDe('- Cascade : b 1.1.0.'), [`${ou} : b 1.1.0, dont l'entrée de journal ne commence pas par « correctif de références » (EVOLUTION.md, EV38)`]);
  assert.deepStrictEqual(erreursDe('- Cascade : a 1.0.2.'), [`${ou} : a 1.0.2, sans entrée au journal de a`]);
  assert.deepStrictEqual(erreursDe('- Cascade : a 1.0.1.', '- Cascade : a 1.0.1.'), [`${ou} : 2 lignes « Cascade », une seule attendue`]);
  assert.deepStrictEqual(erreursDe('- Cascade : la cascade d\'a.'), [`${ou} : « Cascade : la cascade d'a. », des versions « skill X.Y.Z » séparées par des virgules attendues`]);
  git(d, 'checkout', '-q', '--', 'CHANGELOG.md');
  // Les comptes : dès qu'une section nomme un correctif de références, la ligne qu'un plan cite les compte.
  const r = observerDepot({ depot: d });
  assert.deepStrictEqual(r.resume.cascades, { versions: 1, sections: 1 });
  assert.match(ligneDesComptes(r.resume), / ; correctifs de références : 1$/);
  const cli = lancer({ magasin: join(temporaire('magasin-cascades'), MAGASIN), depot: d }, 'depot');
  assert.equal(cli.sortie.split('\n').at(-1), '  correctifs de références : 1, 1 section du CHANGELOG les nomme');
  // Avant, aucune section n'en nomme : la ligne ne change pas, et les plans d'avant se recalculent à l'identique.
  const r0 = observerDepot({ depot: d, jusqua: avant });
  assert.ok(!('cascades' in r0.resume));
  assert.doesNotMatch(ligneDesComptes(r0.resume), /correctifs de références/);
});

/** Le journal à part d'une spécification d'épreuve, l'entrée la plus récente en tête. */
const journalEpreuve = (nom, journal) => `# Journal de révision de ${nom}\n\n${journal.join('\n\n')}\n`;
const A_PART = { journal: 'JOURNAL.md' };
const ENTREE_A1 = '**1.0.1** (2026-12-02) : correctif de références, b 1.1.0.';
const POINT_A_APART = pointEpreuve('a', '1.0.0', 'Reprend b 1.0.0 (`b:D1.INV-1`).', [ENTREE_A]);
/** a 1.0.1, son journal à part : son point d'entrée ne garde que l'entrée de sa version, son journal la gagne. */
const cascadeAPart = () => ({
  'specs/a/manifest.json': manifesteEpreuve('a', '1.0.1', [{ name: 'b', version: '1.1.0' }], [{ version: '1.0.0', file: 'archives/SKILL-v1.0.0.md' }], A_PART),
  'specs/a/archives/SKILL-v1.0.0.md': POINT_A_APART,
  'specs/a/SKILL.md': pointEpreuve('a', '1.0.1', 'Reprend b 1.1.0 (`b:D1.INV-1`).', [ENTREE_A1]),
  'specs/a/JOURNAL.md': journalEpreuve('a', [ENTREE_A1, ENTREE_A]),
  'specs/a/modules/outil/SKILL.md': outilDeA('1.1.0', 'b'.repeat(64), '2.1.2'),
});

test('D13 : le journal d\'un skill vit à part, son point d\'entrée n\'en gardant que l\'entrée de sa version : un correctif de références s\'y certifie, ses versions nommées s\'y lisent ; y passer par un correctif de références est refusé', () => {
  // a 1.0.0 a déjà son journal à part ; son correctif de références retire du point d'entrée l'entrée précédente.
  const d = depotDesJalons();
  commiterFichiers(d, '2026-12-01T09:00:00', 'Spécifications', {
    'specs/b/manifest.json': manifesteEpreuve('b', '1.0.0'),
    'specs/b/SKILL.md': POINT_B,
    'specs/a/manifest.json': manifesteEpreuve('a', '1.0.0', [{ name: 'b', version: '1.0.0' }], [], A_PART),
    'specs/a/SKILL.md': POINT_A_APART,
    'specs/a/JOURNAL.md': journalEpreuve('a', [ENTREE_A]),
    'specs/a/modules/outil/SKILL.md': outilDeA('1.0.0', 'a'.repeat(64), '2.1.2'),
  });
  const base = git(d, 'rev-parse', 'principale').slice(0, 7);
  git(d, 'checkout', '-q', '-b', 'spec/b', 'principale');
  commiterFichiers(d, '2026-12-02T09:00:00', 'spec: b', { ...VERSION_B, ...cascadeAPart(), ...sectionDeB('- Cascade : a 1.0.1.') });
  assert.deepStrictEqual(certifierCascades({ depot: d, base: 'principale' }), { erreurs: [], bilan: { base, versions: ['a 1.0.1', 'b 1.1.0'], cascades: ['a 1.0.1'] } });
  // Le CHANGELOG nomme a 1.0.1 ; a 1.1.0, une version ordinaire, ne la garde plus dans son point d'entrée : elle se lit à part.
  commiterFichiers(d, '2026-12-03T09:00:00', 'spec: a 1.1.0', {
    'specs/a/SKILL.md': pointEpreuve('a', '1.1.0', 'Reprend b 1.1.0 (`b:D1.INV-1`), et davantage.', ['**1.1.0** (2026-12-03) : davantage.']),
    'specs/a/JOURNAL.md': journalEpreuve('a', ['**1.1.0** (2026-12-03) : davantage.', ENTREE_A1, ENTREE_A]),
  });
  assert.deepStrictEqual(controlerCascades({ depot: d }), { erreurs: [], versions: 1, sections: 1 });
  writeFileSync(join(d, 'specs/a/JOURNAL.md'), journalEpreuve('a', ['**1.1.0** (2026-12-03) : davantage.', ENTREE_A]));
  assert.deepStrictEqual(controlerCascades({ depot: d }).erreurs, [`CHANGELOG, « ${TITRE_B} » : a 1.0.1, sans entrée au journal de a`]);
  // Passer son journal à part n'est pas un correctif de références : la version qui le fait est relue comme les autres.
  const e = depotDesReferences();
  git(e, 'checkout', '-q', '-b', 'spec/b', 'principale');
  commiterFichiers(e, '2026-12-02T09:00:00', 'spec: b', { ...VERSION_B, ...cascadeAPart(), 'specs/a/archives/SKILL-v1.0.0.md': POINT_A, ...sectionDeB('- Cascade : a 1.0.1.') });
  assert.deepStrictEqual(certifierCascades({ depot: e, base: 'principale' }).erreurs, ['a 1.0.1 : se dit correctif de références, mais specs/a/JOURNAL.md ajouté (EVOLUTION.md, EV38)']);
});

// ---- D13.INV-8 : le bilan de la trajectoire ----

/** Un contrat d'épreuve qui porte le tableau de sa section 10.8. */
const VIABILITE_EPREUVE = [
  '# Principe d\'évolution des structures, version 1.0.0',
  '',
  '### 10.8 Viabilité des couplages',
  '',
  '| Couplage | Boucle | Preuves | Statut | Ce qui manque |',
  '|---|---|---|---|---|',
  '| 1. Entre systèmes | les instances exportent | `observatoire:D1.INV-2` | prouvé | des données réelles |',
  '| Le dépôt lui-même | sa gouvernance | `observatoire:D13.INV-1` | prouvé | un seul sujet ratifie |',
  '',
].join('\n');
const COUPLAGES_EPREUVE = [
  '| 1. Entre systèmes | ils exportent | `observatoire:D1.INV-2` | prouvé | des données réelles |',
  '| Le dépôt lui-même | il se compte | `observatoire:D13.INV-1` | prouvé | un seul sujet ratifie |',
];
/** Les lignes des plans d'épreuve, qui marquent leurs décisions de trajectoire et leurs choix contre la recommandation. */
const PLANS_EPREUVE = [
  '- Décisions ratifiées avant la rédaction (plan du jalon A) : le cadre (R1) ; un kit (A1, (b), contre la recommandation) ; sans préférence (A2, selon la recommandation).',
  '- Décisions ratifiées avant la rédaction (plan du jalon B) : le noyau (B1, R2) ; la démo (B2, contre la recommandation).',
  '- Décisions ratifiées (pull request n° 5) : le canal de retour (R3).',
].join('\n');
/** L'historique d'épreuve, ses plans et son contrat ; le commit du contrat, où le bilan se fige. */
function historiqueDuBilan() {
  const d = historique();
  commiter(d, '2026-11-06T07:00:00', 'docs: plans', PLANS_EPREUVE);
  recrire(d, '2026-11-06T08:00:00', 'docs: viabilité', VIABILITE_EPREUVE, 'EVOLUTION.md');
  mkdirSync(join(d, 'docs', 'troisieme-ordre'), { recursive: true });
  return { d, fige: git(d, 'rev-parse', '--short=7', 'HEAD') };
}
/** Le commit de fusion de la pull request n° n, abrégé. */
const fusionDe = (d, n) => git(d, 'log', '--first-parent', '--merges', '--abbrev=7', '--format=%h %s').split('\n').find((l) => l.includes(`#${n} from`)).split(' ')[0];
const jalonsDe = (d) => [
  `| A — premier | n° 1 | \`${fusionDe(d, 1)}\` | n° 2, \`${fusionDe(d, 2)}\` | 3 | la spécification a |`,
  `| B — second | n° 3 | \`${fusionDe(d, 3)}\` | n° 4, \`${fusionDe(d, 4)}\` | — | la spécification b |`,
];
const DECISIONS_EPREUVE = [
  '| R1 | le cadre | trois couplages | plan du jalon A |',
  '| R2 | le noyau | un noyau commun | plan du jalon B |',
  '| R3 | le canal | par pull request | pull request n° 5 |',
];
const CHOIX_EPREUVE = ['| A | A1 | un kit |', '| B | B2 | la démo |'];
const bilanDe = (fige, { date = '2026-11-06', comptes, couplages = COUPLAGES_EPREUVE, jalons, decisions = DECISIONS_EPREUVE, choix = CHOIX_EPREUVE }) => [
  '# Bilan d\'épreuve',
  '',
  `> Bilan figé le ${date}, au commit \`${fige}\`. Ce qu'il cite du dépôt se recalcule à ce commit.`,
  '',
  '| Couplage | En bref | Preuves | Statut | Ce qui manque |',
  '|---|---|---|---|---|',
  ...couplages,
  '',
  `- Comptes du dépôt (commit \`${fige}\`) : ${comptes}`,
  '',
  '| Jalon | Pull request | Fusion | Consignation | Hors plan | Apport |',
  '|---|---|---|---|---|---|',
  ...jalons,
  '',
  '| Décision | Objet | Choix ratifié | Consigné |',
  '|---|---|---|---|',
  ...decisions,
  '',
  '| Plan du jalon | Décision | Choix du développeur |',
  '|---|---|---|',
  ...choix,
  '',
].join('\n');

test('D13 : le bilan de la trajectoire, figé à un commit, s\'y vérifie : ses comptes, les couplages de la section 10.8, les fusions de ses jalons et de leurs consignations, dans l\'ordre, avec leurs points hors plan, ses décisions et ses choix contre la recommandation, tous ceux que le CHANGELOG marque ; altéré, il est refusé', () => {
  const { d, fige } = historiqueDuBilan();
  const comptes = ligneDesComptes(observerDepot({ depot: d, jusqua: fige }).resume);
  const juste = { comptes, jalons: jalonsDe(d) };
  const chemin = join(d, ...BILAN.split('/'));
  const erreursDe = (options) => {
    writeFileSync(chemin, bilanDe(fige, { ...juste, ...options }));
    return controlerBilan({ depot: d }).erreurs;
  };
  writeFileSync(chemin, bilanDe(fige, juste));
  assert.deepStrictEqual(controlerBilan({ depot: d }), { erreurs: [], present: true, date: '2026-11-06', commit: fige, couplages: 2, jalons: 2, decisions: 3, choix: 2, verifie: true });
  // Ses comptes : altérés, la ligne recalculée est rendue ; lus à un autre commit que le sien, refusés.
  const alteres = erreursDe({ comptes: comptes.replace('3 pull requests', '4 pull requests') });
  assert.equal(alteres.length, 1);
  assert.match(alteres[0], new RegExp(`^${BILAN} : les comptes cités diffèrent de ceux de l'historique au commit ${fige} ; recalculés : 3 pull requests, `));
  writeFileSync(chemin, bilanDe(fige, juste).replace(`(commit \`${fige}\`)`, `(commit \`${fusionDe(d, 4)}\`)`));
  assert.deepStrictEqual(controlerBilan({ depot: d }).erreurs, [`${BILAN} : comptes lus au commit ${fusionDe(d, 4)}, le bilan étant figé au commit ${fige}`]);
  // Ses couplages : ceux de la section 10.8 à ce commit, dans l'ordre, mêmes preuves, même statut, même manque.
  const [c1, c2] = COUPLAGES_EPREUVE;
  assert.deepStrictEqual(erreursDe({ couplages: [c1.replace('D1.INV-2', 'D1.INV-3'), c2] }), [`${BILAN} : couplage « 1. Entre systèmes » : ses preuves diffèrent de la section 10.8 au commit ${fige} : « \`observatoire:D1.INV-2\` »`]);
  assert.deepStrictEqual(erreursDe({ couplages: [c1, c2.replace('| prouvé |', '| partiel |')] }), [`${BILAN} : couplage « Le dépôt lui-même » : son statut diffère de la section 10.8 au commit ${fige} : « prouvé »`]);
  assert.deepStrictEqual(erreursDe({ couplages: [c1.replace('des données réelles', 'rien'), c2] }), [`${BILAN} : couplage « 1. Entre systèmes » : ce qui lui manque diffère de la section 10.8 au commit ${fige} : « des données réelles »`]);
  assert.deepStrictEqual(erreursDe({ couplages: [c2, c1] }), [`${BILAN} : couplages « Le dépôt lui-même », « 1. Entre systèmes » ; attendus, ceux de la section 10.8 au commit ${fige}, dans l'ordre : « 1. Entre systèmes », « Le dépôt lui-même »`]);
  // Ses jalons : la fusion de sa pull request, celle de sa consignation, l'ordre des fusions, les points hors plan.
  const [a, b] = jalonsDe(d);
  const autreFusion = a.replace(`| \`${fusionDe(d, 1)}\` |`, `| \`${fusionDe(d, 3)}\` |`);
  assert.deepStrictEqual(erreursDe({ jalons: [autreFusion, b] }), [`${BILAN} : jalon « A — premier » : le commit ${fusionDe(d, 3)} n'est pas la fusion de la pull request n° 1 dans l'historique au commit ${fige}, en premier parent`]);
  const autreBranche = git(d, 'rev-parse', '--short=7', `${fusionDe(d, 1)}^2`);
  assert.deepStrictEqual(erreursDe({ jalons: [a.replace(`| \`${fusionDe(d, 1)}\` |`, `| \`${autreBranche}\` |`), b] }), [`${BILAN} : jalon « A — premier » : le commit ${autreBranche} n'est pas la fusion de la pull request n° 1 dans l'historique au commit ${fige}, en premier parent`], 'un commit de la branche fusionnée n\'est pas sa fusion');
  assert.deepStrictEqual(erreursDe({ jalons: [a.replace(`n° 2, \`${fusionDe(d, 2)}\``, `n° 2, \`${fusionDe(d, 4)}\``), b] }), [`${BILAN} : jalon « A — premier » : le commit ${fusionDe(d, 4)} n'est pas la fusion de la consignation n° 2, de branche docs/ratification-1, dans l'historique au commit ${fige}`]);
  assert.deepStrictEqual(erreursDe({ jalons: [b, a] }), [`${BILAN} : jalon « A — premier » : hors de l'ordre des fusions`]);
  assert.deepStrictEqual(erreursDe({ jalons: [a.replace('| 3 |', '| 2 |'), b.replace('| — |', '| 1 |')] }), [
    `${BILAN} : jalon « A — premier » : 2 points hors plan ; le CHANGELOG au commit ${fige} en dit 3`,
    `${BILAN} : jalon « B — second » : 1 point hors plan ; le CHANGELOG au commit ${fige} en dit —`,
  ]);
  assert.deepStrictEqual(erreursDe({ jalons: [a.replace(' | la spécification a |', ' |'), b] }), [`${BILAN} : jalon « A — premier » : six colonnes attendues, « n° N », « \`<commit>\` », « n° M, \`<commit>\` », les points hors plan, un nombre ou « — », et son apport`]);
  // Ses décisions : chacune marquée dans la ligne du lieu qu'il nomme, toutes celles que le CHANGELOG marque.
  const [r1, r2, r3] = DECISIONS_EPREUVE;
  assert.deepStrictEqual(erreursDe({ decisions: [r1.replace('plan du jalon A', 'plan du jalon B'), r2, r3] }), [`${BILAN} : décision « R1 » : la ligne de plan du jalon B, au CHANGELOG du commit ${fige}, ne la marque pas`]);
  assert.deepStrictEqual(erreursDe({ decisions: [r1, r2, r3.replace('pull request n° 5', 'pull request n° 3')] }), [`${BILAN} : décision « R3 » : la ligne de pull request n° 3, au CHANGELOG du commit ${fige}, ne la marque pas`]);
  assert.deepStrictEqual(erreursDe({ decisions: [r1, r2, r3.replace('pull request n° 5', 'pull request n° 9')] }), [`${BILAN} : décision « R3 » : aucune ligne « Décisions ratifiées » de pull request n° 9 au CHANGELOG du commit ${fige}`]);
  assert.deepStrictEqual(erreursDe({ decisions: [r1] }), [`${BILAN} : décisions R2, R3, marquées au CHANGELOG du commit ${fige}, absentes du bilan`]);
  assert.deepStrictEqual(erreursDe({ decisions: [r1, r1, r2, r3] }), [`${BILAN} : décision « R1 » citée deux fois`]);
  // Ses choix : chacun marqué « contre la recommandation » par la ligne de son plan, tous ceux-là.
  const [ca, cb] = CHOIX_EPREUVE;
  assert.deepStrictEqual(erreursDe({ choix: [ca, cb, '| A | A2 | sans préférence |'] }), [`${BILAN} : choix « A, A2 » : la ligne du plan du jalon A, au CHANGELOG du commit ${fige}, ne le marque pas « contre la recommandation »`]);
  assert.deepStrictEqual(erreursDe({ choix: [ca] }), [`${BILAN} : choix contre la recommandation marqué au CHANGELOG du commit ${fige}, absent du bilan : B, B2`]);
  assert.deepStrictEqual(erreursDe({ choix: [cb.replace('| B |', '| A |')] }), [
    `${BILAN} : choix « A, B2 » : la ligne du plan du jalon A, au CHANGELOG du commit ${fige}, ne le marque pas « contre la recommandation »`,
    `${BILAN} : choix contre la recommandation marqués au CHANGELOG du commit ${fige}, absents du bilan : A, A1 ; B, B2`,
  ]);
  // Son en-tête : daté avant son commit, ou absent.
  assert.deepStrictEqual(erreursDe({ date: '2026-11-05' }), [`${BILAN} : daté du 2026-11-05, avant son commit ${fige}, du 2026-11-06`]);
  writeFileSync(chemin, bilanDe(fige, juste).replace(/^> Bilan figé le .*$/m, '> Bilan.'));
  assert.deepStrictEqual(controlerBilan({ depot: d }), { erreurs: [`${BILAN} : en-tête « > Bilan figé le AAAA-MM-JJ, au commit \`<commit>\` » attendu`], present: true, date: null, commit: null, couplages: 2, jalons: 2, decisions: 3, choix: 2, verifie: false });
  // Figé, il ne suit pas le dépôt : commité, puis suivi d'une pull request qui marque un choix de plus, il passe encore.
  recrire(d, '2026-11-06T09:00:00', 'docs: bilan', bilanDe(fige, juste), BILAN);
  pullRequest(d, 6, 'spec/d', [['2026-11-07T09:00:00', 'spec(d): version 1.0.0', '- Décisions ratifiées avant la rédaction (plan du jalon D) : plus tard (D1, contre la recommandation) ; ailleurs (D2, R4).']], '2026-11-07T10:00:00');
  assert.deepStrictEqual(controlerBilan({ depot: d }).erreurs, []);
  assert.equal(git(d, 'status', '--porcelain'), '', 'rien d\'écrit');
});

test('D13 : sans bilan, rien n\'est exigé ; sans historique Git, sa forme seule se vérifie ; un commit qui n\'est pas un ancêtre de celui qui l\'écrit, et un clone superficiel, sont refusés', () => {
  assert.deepStrictEqual(controlerBilan({ depot: temporaire('sans-bilan') }), { erreurs: [], present: false, verifie: true });
  const { d, fige } = historiqueDuBilan();
  const juste = bilanDe(fige, { comptes: ligneDesComptes(observerDepot({ depot: d, jusqua: fige }).resume), jalons: jalonsDe(d) });
  // Sans historique Git, des comptes faux passent : la forme seule se vérifie, et `verifie` le dit.
  const copie = temporaire('bilan-sans-historique');
  mkdirSync(join(copie, 'docs', 'troisieme-ordre'), { recursive: true });
  writeFileSync(join(copie, ...BILAN.split('/')), juste.replace(/ : 3 pull requests, .*$/m, ' : des comptes faux'));
  assert.deepStrictEqual(controlerBilan({ depot: copie }), { erreurs: [], present: true, date: '2026-11-06', commit: fige, couplages: 2, jalons: 2, decisions: 3, choix: 2, verifie: false });
  // Un commit d'une autre branche, jamais fusionnée, n'est pas un ancêtre de la branche courante.
  git(d, 'checkout', '-q', '-b', 'ailleurs', 'principale~1');
  recrire(d, '2026-11-06T09:00:00', 'ailleurs', 'autre\n', 'autre.txt');
  const etranger = git(d, 'rev-parse', '--short=7', 'HEAD');
  git(d, 'checkout', '-q', 'principale');
  const ailleurs = juste.replaceAll(`\`${fige}\``, `\`${etranger}\``);
  writeFileSync(join(d, ...BILAN.split('/')), ailleurs);
  assert.deepStrictEqual(controlerBilan({ depot: d }).erreurs, [`${BILAN} : le commit ${etranger} n'est pas un ancêtre de la branche courante : le bilan se fige sur son historique`]);
  // Fusionné après le commit qui écrit le bilan, il est un ancêtre de la branche, pas du bilan.
  recrire(d, '2026-11-06T10:00:00', 'docs: bilan', ailleurs, BILAN);
  const auteur = git(d, 'rev-parse', '--short=7', 'HEAD');
  execFileSync('git', ['merge', '-q', '--no-ff', '-m', 'Merge branch \'ailleurs\'', 'ailleurs'], { cwd: d, env: datee('2026-11-06T11:00:00'), stdio: 'ignore' });
  assert.deepStrictEqual(controlerBilan({ depot: d }).erreurs, [`${BILAN} : le commit ${etranger} n'est pas un ancêtre du commit qui l'écrit, ${auteur} : le bilan se fige sur son historique`]);
  // Un clone superficiel est refusé.
  recrire(d, '2026-11-06T12:00:00', 'docs: bilan juste', juste, BILAN);
  assert.deepStrictEqual(controlerBilan({ depot: d }).erreurs, []);
  const superficiel = join(temporaire('bilan-superficiel'), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(d).href, superficiel], { stdio: 'ignore' });
  assert.deepStrictEqual(controlerBilan({ depot: superficiel }).erreurs, [`${BILAN} : clone superficiel : l'historique est tronqué, le bilan ne se recalcule pas ; extraire l'historique entier`]);
});

/** Un contrat d'évolution d'épreuve : sa version, ses règles, une règle factice dans un bloc de code, son journal. */
const contratDEpreuve = (version, regles, ...entrees) => `# Principe d'évolution des structures, version ${version}\n\n## 1. Règles\n\n${regles.join('\n')}\n\n\`\`\`\n**EV99** : dans un bloc de code, ce n'est pas une règle.\n\`\`\`\n\nLa prose autour des règles.\n\n## 2. Journal du contrat\n\n${entrees.join('\n\n')}\n`;
const REGLES_1 = ['- **EV1** : une règle ajoutée renforce le contrat.', '- **EV2** (sûreté) : une règle de sûreté ne s\'affaiblit jamais.', '1. **EV3** : un relâchement cite son examen.'];
/** L'entrée d'une version, qui compte et empreinte ses règles, telles que `lireContrat` les lit ; et ce qu'elle dit de plus. */
const entreeDuContrat = (version, regles, plus = '') => {
  const lu = lireContrat(contratDEpreuve(version, regles));
  return `**${version}** (2026-11-30) : ${plus}Règles : ${lu.regles.length}, dont ${lu.regles.filter((r) => r.surete).length} de sûreté, empreinte \`${lu.empreinte}\`.`;
};
/** Un dépôt d'épreuve : le contrat courant, ses archives, et ses examens. */
function depotDuContrat({ courant, archives = [], examens = [] }) {
  const d = temporaire('contrat');
  writeFileSync(join(d, 'EVOLUTION.md'), courant);
  if (archives.length > 0) mkdirSync(join(d, 'archives'));
  for (const [version, texte] of archives) writeFileSync(join(d, 'archives', `EVOLUTION-v${version}.md`), texte);
  if (examens.length > 0) mkdirSync(join(d, EXAMENS), { recursive: true });
  for (const [nom, texte] of examens) writeFileSync(join(d, EXAMENS, nom), texte);
  return d;
}

test('D13 : le contrat d\'évolution se lit dans son texte, version, règles et journal, et ses règles ne changent qu\'avec une version nouvelle', () => {
  const texte = contratDEpreuve('1.0.0', REGLES_1, entreeDuContrat('1.0.0', REGLES_1, 'première version. '));
  const lu = lireContrat(texte);
  assert.deepStrictEqual([lu.version, lu.regles, lu.doublons, [...lu.entrees.keys()]], ['1.0.0', [
    { id: 1, surete: false, texte: 'une règle ajoutée renforce le contrat.' },
    { id: 2, surete: true, texte: 'une règle de sûreté ne s\'affaiblit jamais.' },
    { id: 3, surete: false, texte: 'un relâchement cite son examen.' },
  ], [], ['1.0.0']], 'une liste, numérotée ou non, hors des blocs de code ; la prose n\'est pas une règle');
  assert.equal(lu.empreinte, empreinteDesRegles([...lu.regles].reverse()), 'l\'empreinte ne dépend que des règles, par numéro');
  assert.equal(lireContrat(texte.replace(/\n/g, '\r\n')).empreinte, lu.empreinte, 'en fins de ligne Windows, les mêmes règles');
  assert.deepStrictEqual(controlerContrat({ depot: depotDuContrat({ courant: texte }) }), { erreurs: [], bilan: { version: '1.0.0', regles: 3, surete: 1, precedente: null, ajoutees: [], relachees: [] } });
  const erreursDe = (courant) => controlerContrat({ depot: depotDuContrat({ courant }) }).erreurs;
  // Une règle changée sans version nouvelle : l'entrée ne la compte plus.
  assert.match(erreursDe(texte.replace('un relâchement cite son examen.', 'un relâchement cite ses preuves.')).join(' ; '), /^EVOLUTION\.md : règles changées sans version nouvelle : l'entrée 1\.0\.0 dit 3 règles, dont 1 de sûreté, empreinte [0-9a-f]{12}…, le texte en a 3, dont 1 de sûreté, empreinte [0-9a-f]{12}… ; une règle ne change qu'avec une version nouvelle et son entrée$/);
  assert.match(erreursDe(texte.replace('- **EV1** :', '- **EV1** (sûreté) :')).join(' ; '), /règles changées sans version nouvelle : l'entrée 1\.0\.0 dit 3 règles, dont 1 de sûreté, .* le texte en a 3, dont 2 de sûreté/);
  assert.deepStrictEqual(erreursDe(texte.replace('La prose autour des règles.', 'Une prose récrite, librement.')), [], 'la prose change sans version');
  assert.deepStrictEqual(erreursDe(texte.replace('version 1.0.0', 'version 1.0')), ['EVOLUTION.md : titre « # Principe d\'évolution des structures, version X.Y.Z » attendu']);
  assert.deepStrictEqual(erreursDe(texte.replace('version 1.0.0', 'version 1.0.1')), ['EVOLUTION.md : le journal du contrat n\'a pas d\'entrée pour 1.0.1', 'EVOLUTION.md : version 1.0.0 du journal sans son archive, archives/EVOLUTION-v1.0.0.md']);
  assert.ok(erreursDe(texte.replace('1. **EV3** :', '1. **EV2** :')).includes('EVOLUTION.md : règle EV2 marquée deux fois'));
  assert.ok(erreursDe(contratDEpreuve('1.0.0', [], entreeDuContrat('1.0.0', []))).includes('EVOLUTION.md : aucune règle EVn'));
  assert.deepStrictEqual(erreursDe(contratDEpreuve('1.0.0', REGLES_1, '**1.0.0** (2026-11-30) : première version, sans ses règles.')), ['EVOLUTION.md : l\'entrée 1.0.0 du journal ne dit pas ses règles, « Règles : N, dont K de sûreté, empreinte `…` »']);
  assert.deepStrictEqual(controlerContrat({ depot: temporaire('sans-contrat') }), { erreurs: ['EVOLUTION.md absent'], bilan: null });
});

test('D13 : contre son archive, une règle ajoutée renforce le contrat, une règle retirée ou reformulée le relâche, avec son examen d\'objet evolution ; une règle de sûreté ne s\'affaiblit jamais, un numéro ne se reprend pas', () => {
  const entree1 = entreeDuContrat('1.0.0', REGLES_1, 'première version. ');
  const archive1 = ['1.0.0', contratDEpreuve('1.0.0', REGLES_1, entree1)];
  /** La version 1.1.0, ses règles, ce que dit son entrée, et ses examens. */
  const v11 = (regles, plus, examens = []) => controlerContrat({ depot: depotDuContrat({ courant: contratDEpreuve('1.1.0', regles, entreeDuContrat('1.1.0', regles, plus), entree1), archives: [archive1], examens }) });
  // Renforcements : une règle ajoutée ; une règle qui devient de sûreté. Chacun dit sa migration.
  const ajout = [...REGLES_1, '- **EV4** : une règle nouvelle prend un numéro neuf.'];
  assert.deepStrictEqual(v11(ajout, 'Migration : rien pour les instances. '), { erreurs: [], bilan: { version: '1.1.0', regles: 4, surete: 1, precedente: '1.0.0', ajoutees: ['EV4'], relachees: [] } });
  assert.deepStrictEqual(v11(ajout, '').erreurs, ['EVOLUTION.md : contrat changé depuis 1.0.0 : l\'entrée 1.1.0 du journal ne dit pas sa migration (« Migration : »)']);
  const surete = REGLES_1.map((r) => r.replace('1. **EV3** :', '1. **EV3** (sûreté) :'));
  assert.deepStrictEqual(v11(surete, 'Migration : rien. '), { erreurs: [], bilan: { version: '1.1.0', regles: 3, surete: 2, precedente: '1.0.0', ajoutees: [], relachees: [] } });
  assert.equal(v11(surete, '').erreurs.length, 1);
  assert.deepStrictEqual(v11(REGLES_1, 'prose seule. ').erreurs, [], 'une version sans règle changée ne demande rien');
  // Relâchements : une règle retirée, une règle reformulée ; l'examen, cité, ses preuves et sa migration.
  const retrait = REGLES_1.slice(0, 2);
  const examen = (avis) => ['evolution-1.1.0.md', examenDe(`format: observatoire.examen/1\ndate: 2026-11-30\nobjet: evolution\nversion: 1.1.0\nexaminateur: observateur-externe\nmodele: gemini-3-flash-preview\navis: ${avis}`)];
  const cite = `Examen : ${EXAMENS}/evolution-1.1.0.md. Preuves : deux instances. Migration : rien. `;
  assert.deepStrictEqual(v11(retrait, cite, [examen('favorable')]), { erreurs: [], bilan: { version: '1.1.0', regles: 2, surete: 1, precedente: '1.0.0', ajoutees: [], relachees: ['EV3 retirée'] } });
  assert.deepStrictEqual(v11(retrait, 'Migration : rien. ').erreurs, [
    `EVOLUTION.md : contrat relâché depuis 1.0.0 (EV3 retirée) : examen absent, ${EXAMENS}/evolution-1.1.0.md attendu, d'objet evolution (section 10.7)`,
    `EVOLUTION.md : contrat relâché depuis 1.0.0 (EV3 retirée) : l'entrée 1.1.0 du journal ne cite pas son examen, ${EXAMENS}/evolution-1.1.0.md`,
    'EVOLUTION.md : contrat relâché depuis 1.0.0 (EV3 retirée) : l\'entrée 1.1.0 du journal ne dit pas ses preuves (« Preuves : »)',
  ]);
  const reformulee = REGLES_1.map((r) => r.replace('une règle ajoutée renforce le contrat.', 'une règle ajoutée renforce le contrat, sans examen.'));
  assert.deepStrictEqual(v11(reformulee, cite, [examen('reserve')]).bilan.relachees, ['EV1 reformulée'], 'une règle reformulée relâche, même si elle renforce');
  assert.deepStrictEqual(v11(reformulee, cite, [examen('defavorable')]).erreurs, ['EVOLUTION.md : contrat relâché depuis 1.0.0 (EV1 reformulée) : l\'entrée 1.1.0 du journal ne dit pas sa réponse à l\'avis défavorable (« Réponse à l\'examen »)']);
  assert.deepStrictEqual(v11(reformulee, `${cite}Réponse à l'examen : la règle reste entière. `, [examen('defavorable')]).erreurs, []);
  // Une règle de sûreté ne se retire, ne se reformule ni ne perd sa marque.
  const garde = /règle de sûreté EV2 (retirée|affaiblie) depuis 1\.0\.0 : une règle de sûreté ne s'affaiblit jamais \(section 10\.7\)/;
  for (const regles of [[REGLES_1[0], REGLES_1[2]], REGLES_1.map((r) => r.replace('ne s\'affaiblit jamais.', 'ne s\'affaiblit pas.')), REGLES_1.map((r) => r.replace(' (sûreté)', ''))]) {
    const r = v11(regles, cite, [examen('favorable')]);
    assert.ok(r.erreurs.some((e) => garde.test(e)), r.erreurs.join(' ; '));
  }
  // Un numéro se prend une fois : EV3, retirée en 1.1.0, ne revient pas en 1.2.0 sous un autre texte.
  const entree11 = entreeDuContrat('1.1.0', retrait, cite);
  const archive11 = ['1.1.0', contratDEpreuve('1.1.0', retrait, entree11, entree1)];
  const repris = [...retrait, '1. **EV3** : un autre texte, sous un numéro déjà pris.'];
  const v12 = (regles, archives = [archive1, archive11]) => controlerContrat({ depot: depotDuContrat({ courant: contratDEpreuve('1.2.0', regles, entreeDuContrat('1.2.0', regles, 'Migration : rien. '), entree11, entree1), archives }) });
  assert.deepStrictEqual(v12(repris).erreurs, ['EVOLUTION.md : EV3 : identifiant déjà pris par une version antérieure ; une règle nouvelle prend un numéro neuf']);
  assert.deepStrictEqual(v12([...retrait, '- **EV4** : un numéro neuf.']), { erreurs: [], bilan: { version: '1.2.0', regles: 3, surete: 1, precedente: '1.1.0', ajoutees: ['EV4'], relachees: [] } });
  // Les archives : intactes, chacune avant la version courante, une par version du journal.
  assert.ok(v12(retrait, [archive1]).erreurs.includes('EVOLUTION.md : version 1.1.0 du journal sans son archive, archives/EVOLUTION-v1.1.0.md'), 'et la comparaison se fait à la dernière archive qui reste');
  assert.ok(v12(retrait, [[archive1[0], archive1[1].replace('un relâchement cite son examen.', 'un relâchement se décide seul.')], archive11]).erreurs.includes('EVOLUTION.md : archives/EVOLUTION-v1.0.0.md : ses règles ne sont plus celles de son entrée ; une archive n\'est jamais éditée'));
  assert.ok(v12(retrait, [[archive1[0], archive1[1].replace('version 1.0.0', 'version 1.0.1')], archive11]).erreurs.includes('EVOLUTION.md : archives/EVOLUTION-v1.0.0.md : sa version, 1.0.1, n\'est pas celle de son nom'));
  assert.ok(v12(retrait, [archive1, archive11, ['1.2.0', archive11[1].replace('version 1.1.0', 'version 1.2.0')]]).erreurs.includes('EVOLUTION.md : archives/EVOLUTION-v1.2.0.md : une archive précède la version courante, 1.2.0'));
});

// ---- Ligne de commande ----

/**
 * Un relevé d'épreuve de la forge, tel que `gh api` l'écrit (module `depot`, section 6) : les pull requests fermées
 * en deux pages mises bout à bout, les commits de chacune, les contrôles de chaque commit, `[nom, conclusion, statut]`.
 */
function releveDe(dossier, { pulls, commits, controles }) {
  mkdirSync(join(dossier, 'commits'), { recursive: true });
  mkdirSync(join(dossier, 'controles'), { recursive: true });
  const moitie = Math.ceil(pulls.length / 2);
  writeFileSync(join(dossier, 'pulls.json'), `${JSON.stringify(pulls.slice(0, moitie))}\n${JSON.stringify(pulls.slice(moitie))}\n`);
  for (const [n, shas] of Object.entries(commits)) writeFileSync(join(dossier, 'commits', `${n}.json`), JSON.stringify(shas.map((sha) => ({ sha, commit: { message: 'm' } }))));
  for (const [sha, runs] of Object.entries(controles)) writeFileSync(join(dossier, 'controles', `${sha}.json`), JSON.stringify({ total_count: runs.length, check_runs: runs.map(([name, conclusion, status = 'completed']) => ({ name, status, conclusion })) }));
  return dossier;
}
const empreinte = (c) => c.repeat(40);
const pullDe = (number, ref, { fusionnee = true, depot = 'Epreuve/depot' } = {}) => ({ number, head: { ref }, base: { repo: { full_name: depot } }, merged_at: fusionnee ? '2026-11-02T11:00:00Z' : null, merge_commit_sha: empreinte(String(number)) });
/** Le relevé d'épreuve : #1, deux commits, le premier refusé deux fois ; #2, fermée sans fusion ; #3, un commit refusé, relancé, puis un commit sans contrôle. */
const RELEVE = {
  pulls: [pullDe(3, 'spec/b'), pullDe(2, 'essai', { fusionnee: false }), pullDe(1, 'spec/a')],
  commits: { 1: [empreinte('a'), empreinte('b')], 3: [empreinte('c'), empreinte('d')] },
  controles: {
    [empreinte('a')]: [['recette (windows)', 'failure'], ['recette (ubuntu)', 'timed_out'], ['vérificateur', 'success'], ['analyse', 'skipped']],
    [empreinte('b')]: [['recette (ubuntu)', 'success'], ['analyse', 'neutral'], ['ancien', 'cancelled']],
    [empreinte('c')]: [['recette', 'startup_failure'], ['recette', 'failure']],
    [empreinte('d')]: [],
  },
};
const EXPORT_DU_RELEVE = {
  format: FORMAT_CI,
  depot: 'Epreuve/depot',
  pullRequests: [
    { pr: 1, branche: 'spec/a', fusion: empreinte('1'), commits: [{ sha: empreinte('a'), controles: 4, refus: ['recette (ubuntu)', 'recette (windows)'] }, { sha: empreinte('b'), controles: 3, refus: [] }] },
    { pr: 3, branche: 'spec/b', fusion: empreinte('3'), commits: [{ sha: empreinte('c'), controles: 2, refus: ['recette'] }, { sha: empreinte('d'), controles: 0, refus: [] }] },
  ],
};

test('D13 : un relevé de la forge se traduit hors ligne en export observatoire.ci/1, déterministe ; un relevé incomplet, un contrôle en cours ou deux dépôts sont refusés', () => {
  // Des pages JSON mises bout à bout, comme les écrit gh api --paginate ; un crochet dans une chaîne n'en ferme rien.
  assert.deepStrictEqual(valeursJson('[{"a":"]\\"["}]\n[{"b":2}]'), [[{ a: ']"[' }], [{ b: 2 }]]);
  assert.throws(() => valeursJson('[] x'), /caractère « x » hors d'une valeur JSON/);
  assert.throws(() => valeursJson('[{"a":1}'), /JSON tronqué/);
  const releve = releveDe(temporaire('releve'), RELEVE);
  assert.deepStrictEqual(importerCi(releve), { export: EXPORT_DU_RELEVE, erreurs: [] }, 'par numéro croissant ; la fermée sans fusion n\'y est pas ; un refus par nom, trié ; ignoré, neutre ou annulé ne refusent pas, mais comptent');
  const texte = ecrireExportCi(EXPORT_DU_RELEVE);
  assert.equal(texte.split('\n').length, 15, 'une ligne par pull request, une par commit, rien d\'autre');
  assert.deepStrictEqual(lireExportCi(texte), { export: EXPORT_DU_RELEVE, erreurs: [] });
  // La ligne de commande l'écrit à sa place, ou dans --sortie, à l'octet près, à chaque import.
  const depot = temporaire('depot-ci');
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot };
  const sortie = `export des contrôles de la CI : 2 pull requests fusionnées, 4 commits, dont 3 contrôlés et 2 refusés ; écrit dans ${join(depot, ...CI.split('/'))}`;
  assert.deepStrictEqual(lancer(contexte, 'ci', 'importer', releve), { code: 0, sortie, erreur: '' });
  assert.equal(readFileSync(join(depot, ...CI.split('/')), 'utf8'), texte);
  assert.equal(lancer(contexte, 'ci', 'importer', releve).code, 0);
  assert.equal(readFileSync(join(depot, ...CI.split('/')), 'utf8'), texte);
  const ailleurs = join(temporaire('sortie-ci'), 'controles.json');
  assert.equal(lancer(contexte, 'ci', 'importer', releve, '--sortie', ailleurs).code, 0);
  assert.equal(readFileSync(ailleurs, 'utf8'), texte);
  for (const args of [[], ['importer'], ['exporter', releve], ['importer', releve, '--autre', ailleurs], ['importer', '--sortie', ailleurs]]) assert.equal(lancer(contexte, 'ci', ...args).code, 2, args.join(' '));
  // Refusés, sans rien écrire : un relevé incomplet, un contrôle en cours, deux dépôts, un fichier tronqué.
  const variante = (nom, changer) => {
    const r = structuredClone(RELEVE);
    changer(r);
    return releveDe(temporaire(nom), r);
  };
  const incomplet = variante('incomplet', () => {});
  rmSync(join(incomplet, 'controles', `${empreinte('d')}.json`));
  assert.deepStrictEqual(importerCi(incomplet), { export: null, erreurs: [`relevé incomplet : controles/${empreinte('d')}.json absent`] });
  assert.deepStrictEqual(importerCi(variante('en-cours', (r) => r.controles[empreinte('b')].push(['recette (windows)', null, 'in_progress']))), { export: null, erreurs: [`controles/${empreinte('b')}.json : 1 contrôle en cours, recette (windows) ; relever après leur fin`] });
  assert.deepStrictEqual(importerCi(variante('deux-depots', (r) => { r.pulls[0].base.repo.full_name = 'Autre/depot'; })), { export: null, erreurs: ['pulls.json : un seul dépôt attendu, Autre/depot, Epreuve/depot'] });
  assert.deepStrictEqual(importerCi(variante('sans-fusion', (r) => { r.pulls = [r.pulls[1]]; })), { export: null, erreurs: ['pulls.json : aucune pull request fusionnée'] });
  const tronque = variante('tronque', () => {});
  writeFileSync(join(tronque, 'commits', '3.json'), '[{"sha": "');
  assert.deepStrictEqual(importerCi(tronque), { export: null, erreurs: ['commits/3.json : JSON tronqué'] });
  const vierge = temporaire('depot-vierge');
  const refus = lancer({ ...contexte, depot: vierge }, 'ci', 'importer', incomplet);
  assert.deepStrictEqual(refus, { code: 1, sortie: '', erreur: `REFUS  relevé incomplet : controles/${empreinte('d')}.json absent` });
  assert.ok(!existsSync(join(vierge, 'observatoire')), 'rien d\'écrit');
  // L'export se lit au format fermé : chaque écart est nommé.
  const mauvais = {
    format: 'observatoire.ci/2', depot: 'sans-barre', pullRequests: [
      { pr: 3, branche: 'b', fusion: empreinte('3'), commits: [{ sha: empreinte('c'), controles: 1, refus: ['z', 'a'] }, { sha: empreinte('c'), controles: 0, refus: ['a'] }] },
      { pr: 2, branche: '', fusion: 'court', commits: [], en: 'trop' },
    ],
  };
  assert.deepStrictEqual(lireExportCi(JSON.stringify(mauvais)), {
    export: null,
    erreurs: [
      `${CI} : format « observatoire.ci/2 » : ${FORMAT_CI} attendu`,
      `${CI} : depot « sans-barre » : propriétaire/nom de la forge attendu`,
      `${CI} : pull request n° 3, commit ccccccc : refus, des noms triés, chacun une fois`,
      `${CI} : pull request n° 3, commit ccccccc : plus de refus que de contrôles`,
      `${CI} : pull request n° 3, commit ccccccc : cité deux fois`,
      `${CI} : pull request n° 3, commit ccccccc : plus de refus que de contrôles`,
      `${CI} : pull request n° 2 : clé inconnue « en »`,
      `${CI} : pull request n° 2 : les pull requests vont par numéro croissant, chacune une fois`,
      `${CI} : pull request n° 2 : branche attendue`,
      `${CI} : pull request n° 2 : fusion, l'empreinte entière de son commit de fusion, attendue`,
      `${CI} : pull request n° 2 : commits, une liste non vide, attendue`,
    ],
  });
  assert.match(lireExportCi('pas du JSON').erreurs[0], new RegExp(`^${CI.replace(/[./]/g, '\\$&')} : JSON illisible \\(`));
});

/** Les fusions de pull request de l'historique d'épreuve : numéro, branche, commit de fusion, commits du plus ancien au plus récent. */
const fusionsDe = (d) => Object.fromEntries(git(d, 'log', '--first-parent', '--merges', '--format=%H %P%x09%s', 'HEAD').split('\n').flatMap((l) => {
  const [tete, sujet] = l.split('\t');
  const m = /^Merge pull request #(\d+) from [^/]+\/(.+)$/.exec(sujet ?? '');
  if (!m) return [];
  const [fusion, p1, p2] = tete.split(' ');
  return [[m[1], { pr: Number(m[1]), branche: m[2], fusion, commits: git(d, 'rev-list', '--reverse', `${p1}..${p2}`).split('\n') }]];
}));
/** Un export d'épreuve des pull requests nommées : chaque commit contrôlé deux fois, sauf où `controles` et `refus`, par « n.k », le k-ième commit de la n°, disent autrement. */
const exportDe = (d, numeros, { refus = {}, controles = {} } = {}) => {
  const f = fusionsDe(d);
  return {
    format: FORMAT_CI,
    depot: 'Epreuve/depot',
    pullRequests: numeros.map((n) => ({ pr: n, branche: f[n].branche, fusion: f[n].fusion, commits: f[n].commits.map((sha, k) => ({ sha, controles: controles[`${n}.${k}`] ?? 2, refus: refus[`${n}.${k}`] ?? [] })) })),
  };
};
const deposerExport = (d, x) => {
  mkdirSync(join(d, 'observatoire', 'ci'), { recursive: true });
  writeFileSync(join(d, ...CI.split('/')), typeof x === 'string' ? x : ecrireExportCi(x));
};
const commiterExport = (d, iso, x) => {
  deposerExport(d, x);
  git(d, 'add', CI);
  execFileSync('git', ['commit', '-q', '-m', 'docs(ci): export des contrôles'], { cwd: d, env: datee(iso), stdio: 'ignore' });
};

test('D13 : l\'export au commit lu donne les refus de la CI, par pull request et au résumé, et un segment de la ligne ; sans export, non mesurés, la ligne inchangée', () => {
  const d = historique();
  const avant = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  const sans = ligneDesComptes(observerDepot({ depot: d }).resume);
  commiterExport(d, '2026-11-06T09:00:00', exportDe(d, [1, 2, 3, 4], { refus: { '1.0': ['recette (ubuntu)'], '3.0': ['recette (ubuntu)', 'recette (windows)'] }, controles: { '2.0': 0 } }));
  const r = observerDepot({ depot: d });
  assert.deepStrictEqual(r.resume.refusCi, {
    pullRequests: 4,
    nonRelevees: [5],
    commits: { controles: 4, refuses: 2, sansControle: 1 },
    refusees: [1, 3],
    fusionsMalgreRefus: [3],
    controles: [{ nom: 'recette (ubuntu)', refus: 2 }, { nom: 'recette (windows)', refus: 1 }],
    parPullRequest: [
      { pr: 1, commits: 2, controles: 2, refuses: 1, refus: ['recette (ubuntu)'], fusionMalgreRefus: false },
      { pr: 2, commits: 1, controles: 0, refuses: 0, refus: [], fusionMalgreRefus: false },
      { pr: 3, commits: 1, controles: 1, refuses: 1, refus: ['recette (ubuntu)', 'recette (windows)'], fusionMalgreRefus: true },
      { pr: 4, commits: 1, controles: 1, refuses: 0, refus: [], fusionMalgreRefus: false },
    ],
  }, 'les consignations comptent ; la n° 5, fusionnée et que l\'export ne couvre pas, est non relevée ; la n° 1, reprise, n\'est pas fusionnée malgré un refus');
  const segment = '2 commits refusés sur 4 contrôlés, dans 2 des 4 pull requests relevées ; fusion malgré un refus : n° 3';
  assert.equal(ligneDesComptes(r.resume), `${sans} ; ${segment}`);
  // Au commit d'avant l'export, rien ne change : les lignes déjà citées se recalculent à l'identique.
  const d0 = observerDepot({ depot: d, jusqua: avant });
  assert.deepStrictEqual([d0.resume.refusCi, ligneDesComptes(d0.resume)], ['non mesurés', sans]);
  assert.deepStrictEqual(observerDepot({ depot: d, depuis: '2026-11-04' }).resume.refusCi, {
    pullRequests: 2,
    nonRelevees: [5],
    commits: { controles: 2, refuses: 1, sansControle: 0 },
    refusees: [3],
    fusionsMalgreRefus: [3],
    controles: [{ nom: 'recette (ubuntu)', refus: 1 }, { nom: 'recette (windows)', refus: 1 }],
    parPullRequest: [
      { pr: 3, commits: 1, controles: 1, refuses: 1, refus: ['recette (ubuntu)', 'recette (windows)'], fusionMalgreRefus: true },
      { pr: 4, commits: 1, controles: 1, refuses: 0, refus: [], fusionMalgreRefus: false },
    ],
  });
  // L'arbre de travail compte sans --jusqua ; le commit lu, avec.
  const tete = git(d, 'rev-parse', 'HEAD').slice(0, 7);
  deposerExport(d, exportDe(d, [1, 2, 3, 4, 5]));
  assert.deepStrictEqual([observerDepot({ depot: d }).resume.refusCi.nonRelevees, observerDepot({ depot: d }).resume.refusCi.commits.refuses], [[], 0]);
  assert.equal(ligneDesComptes(observerDepot({ depot: d, jusqua: tete }).resume), `${sans} ; ${segment}`);
  deposerExport(d, ecrireExportCi(exportDe(d, [1])).replace(`"format": "${FORMAT_CI}"`, '"format": "observatoire.ci/2"'));
  assert.deepStrictEqual(observerDepot({ depot: d }).erreurs, [`${CI} : format « observatoire.ci/2 » : ${FORMAT_CI} attendu`], 'un export hors format est refusé, pas ignoré');
  git(d, 'checkout', '-q', '--', CI);
  // La commande depot le dit en clair, et --ligne le cite.
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: d };
  const clair = lancer(contexte, 'depot').sortie.split('\n');
  assert.deepStrictEqual(clair.slice(-2), [
    '  refus de la CI : 2 commits refusés sur 4 contrôlés, 1 sans contrôle, dans 2 des 4 pull requests relevées : #1, #3 ; fusion malgré un refus : #3 ; non relevées : #5',
    '  contrôles qui refusent : recette (ubuntu) 2, recette (windows) 1',
  ]);
  assert.equal(lancer(contexte, 'depot', '--jusqua', avant).sortie.split('\n').at(-1), `  refus de la CI : non mesurés, aucun export ${CI} au commit lu`);
  assert.equal(lancer(contexte, 'depot', '--ligne').sortie, `- Comptes lus avant le plan (commit \`${tete}\`) : ${sans} ; ${segment}`);
});

test('D13 : l\'export couvre chaque pull request consignée et chaque fusion d\'avant le commit qui l\'écrit, ses commits dans l\'historique (EV36)', () => {
  const d = historique();
  assert.deepStrictEqual(controlerExportCi({ depot: d }), { erreurs: [`${CI} absent : chaque consignation dépose l'export des contrôles de la CI (EVOLUTION.md, EV36)`], bilan: null });
  // Déposé sans être commité : il couvre chaque fusion de la branche courante.
  deposerExport(d, exportDe(d, [1, 2, 3, 4, 5], { refus: { '5.0': ['recette'] } }));
  assert.deepStrictEqual(controlerExportCi({ depot: d }), { erreurs: [], bilan: { pullRequests: 5, commits: 6, controles: 6, refuses: 1, fusionsMalgreRefus: [5], fusionsCouvertes: 5, verifie: true } });
  deposerExport(d, exportDe(d, [2, 3, 4]));
  assert.deepStrictEqual(controlerExportCi({ depot: d }).erreurs, [
    `${CI} : la pull request n° 1, dont le CHANGELOG consigne les décisions, n'y figure pas ; la consignation dépose l'export à jour (EVOLUTION.md, EV36)`,
    `${CI} : la pull request n° 1, fusionnée avant le commit qui écrit l'export, n'y figure pas (EVOLUTION.md, EV36)`,
    `${CI} : la pull request n° 5, fusionnée avant le commit qui écrit l'export, n'y figure pas (EVOLUTION.md, EV36)`,
  ]);
  // Un commit d'une autre pull request, un commit de fusion hors de l'historique.
  const etranger = exportDe(d, [1, 2, 3, 4, 5]);
  etranger.pullRequests[2].commits.push({ sha: etranger.pullRequests[0].commits[0].sha, controles: 0, refus: [] });
  etranger.pullRequests[3].fusion = empreinte('f');
  deposerExport(d, etranger);
  assert.deepStrictEqual(controlerExportCi({ depot: d }).erreurs, [
    `${CI} : pull request n° 3 : le commit ${etranger.pullRequests[0].commits[0].sha.slice(0, 7)} n'est pas dans sa pull request`,
    `${CI} : pull request n° 4 : son commit de fusion, fffffff, n'est pas dans l'historique de la branche courante`,
  ]);
  // Commité avant la n° 6 : la n° 6, fusionnée après lui, n'y manque pas ; sa consignation, si.
  rmSync(join(d, 'observatoire'), { recursive: true });
  git(d, 'reset', '-q', '--hard', 'HEAD~1');
  commiterExport(d, '2026-11-05T08:00:00', exportDe(d, [1, 2, 3, 4]));
  pullRequest(d, 6, 'spec/d', [['2026-11-05T09:00:00', 'spec(d): version 1.0.0']], '2026-11-05T10:00:00');
  assert.deepStrictEqual(controlerExportCi({ depot: d }), { erreurs: [], bilan: { pullRequests: 4, commits: 5, controles: 5, refuses: 0, fusionsMalgreRefus: [], fusionsCouvertes: 4, verifie: true } });
  // Extrait en fins de ligne CRLF, comme sous Windows, il reste celui du commit qui l'écrit.
  const lf = readFileSync(join(d, ...CI.split('/')), 'utf8');
  writeFileSync(join(d, ...CI.split('/')), lf.replace(/\n/g, '\r\n'));
  assert.deepStrictEqual(controlerExportCi({ depot: d }).erreurs, []);
  writeFileSync(join(d, ...CI.split('/')), lf);
  appendFileSync(join(d, 'CHANGELOG.md'), `${ratifiees(6, 'aucun point au-delà du plan')}\n`);
  assert.deepStrictEqual(controlerExportCi({ depot: d }).erreurs, [`${CI} : la pull request n° 6, dont le CHANGELOG consigne les décisions, n'y figure pas ; la consignation dépose l'export à jour (EVOLUTION.md, EV36)`], 'une consignation qui oublie l\'export échoue');
  // Mis à jour dans l'arbre de travail : il couvre tout, jusqu'à la branche courante ; une fusion sans merge commit ne se confronte que par son commit.
  const direct = git(d, 'log', '-1', '--format=%H', '--grep', 'correction directe');
  const ajour = exportDe(d, [1, 2, 3, 4, 6]);
  ajour.pullRequests.push({ pr: 7, branche: 'spec/e', fusion: direct, commits: [{ sha: empreinte('e'), controles: 1, refus: [] }] });
  deposerExport(d, ajour);
  assert.deepStrictEqual(controlerExportCi({ depot: d }), { erreurs: [], bilan: { pullRequests: 6, commits: 7, controles: 7, refuses: 0, fusionsMalgreRefus: [], fusionsCouvertes: 5, verifie: true } });
  // Sans historique Git, la forme et les consignations seules ; un clone superficiel est refusé.
  const copie = temporaire('ci-hors-git');
  mkdirSync(join(copie, 'observatoire', 'ci'), { recursive: true });
  for (const f of ['CHANGELOG.md', CI]) writeFileSync(join(copie, ...f.split('/')), readFileSync(join(d, ...f.split('/'))));
  assert.deepStrictEqual(controlerExportCi({ depot: copie }), { erreurs: [], bilan: { pullRequests: 6, commits: 7, controles: 7, refuses: 0, fusionsMalgreRefus: [], fusionsCouvertes: 0, verifie: false } });
  writeFileSync(join(copie, ...CI.split('/')), ecrireExportCi(exportDe(d, [1, 2, 3, 4])));
  assert.deepStrictEqual(controlerExportCi({ depot: copie }).erreurs, [`${CI} : la pull request n° 6, dont le CHANGELOG consigne les décisions, n'y figure pas ; la consignation dépose l'export à jour (EVOLUTION.md, EV36)`]);
  const superficiel = join(temporaire('ci-superficiel'), 'clone');
  execFileSync('git', ['clone', '-q', '--depth', '1', pathToFileURL(d).href, superficiel], { stdio: 'ignore' });
  assert.deepStrictEqual(controlerExportCi({ depot: superficiel }).erreurs, ['clone superficiel : l\'historique est tronqué, l\'export des contrôles de la CI ne se confronte pas à lui ; extraire l\'historique entier']);
});

test('D13 : ci importer --ajout complète l\'export des pull requests d\'un relevé, sans toucher aux autres ; un autre dépôt ou une pull request déjà présente sont refusés', () => {
  const depot = temporaire('ajout');
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot };
  const cible = join(depot, ...CI.split('/'));
  const seule = (n) => ({ ...EXPORT_DU_RELEVE, pullRequests: EXPORT_DU_RELEVE.pullRequests.filter((p) => p.pr === n) });
  // Le relevé de la seule n° 3, ajouté à un export qui couvre la n° 1 : l'export entier, à l'octet près.
  const releve3 = releveDe(temporaire('releve-3'), { ...RELEVE, pulls: [RELEVE.pulls[0]], commits: { 3: RELEVE.commits[3] } });
  assert.deepStrictEqual(lancer(contexte, 'ci', 'importer', releve3, '--ajout'), { code: 1, sortie: '', erreur: `REFUS  --ajout : aucun export à compléter, ${cible} ; relever le dépôt en entier` });
  mkdirSync(dirname(cible), { recursive: true });
  writeFileSync(cible, ecrireExportCi(seule(1)));
  assert.deepStrictEqual(lancer(contexte, 'ci', 'importer', releve3, '--ajout'), { code: 0, sortie: `export des contrôles de la CI : 1 pull request ajoutée, 2 commits, dont 1 contrôlé et 1 refusé ; 2 en tout ; écrit dans ${cible}`, erreur: '' });
  assert.equal(readFileSync(cible, 'utf8'), ecrireExportCi(EXPORT_DU_RELEVE));
  // Déjà présente : refusée, l'export intact ; --sortie et --ajout dans l'ordre qu'on veut.
  const refus = lancer(contexte, 'ci', 'importer', releve3, '--sortie', cible, '--ajout');
  assert.deepStrictEqual(refus, { code: 1, sortie: '', erreur: 'REFUS  pull request n° 3 déjà dans l\'export : relever le dépôt en entier pour la relever de nouveau' });
  assert.equal(readFileSync(cible, 'utf8'), ecrireExportCi(EXPORT_DU_RELEVE));
  assert.deepStrictEqual(ajouterExportCi({ ...seule(1), depot: 'Autre/depot' }, seule(3)), { export: null, erreurs: ['export de Autre/depot, relevé de Epreuve/depot : un seul dépôt'] });
  writeFileSync(cible, ecrireExportCi(seule(1)).replace(`"format": "${FORMAT_CI}"`, '"format": "observatoire.ci/2"'));
  assert.deepStrictEqual(lancer(contexte, 'ci', 'importer', releve3, '--ajout').erreur, `REFUS  ${cible} : format « observatoire.ci/2 » : ${FORMAT_CI} attendu`);
  for (const args of [[releve3, '--ajout', '--ajout'], [releve3, '--sortie'], [releve3, '--sortie', '--ajout'], [releve3, '--autre']]) assert.equal(lancer(contexte, 'ci', 'importer', ...args).code, 2, args.join(' '));
});

test('D13 : depot --direct montre l\'état présent de la forge, par releve-ci.mjs dans un processus à part, marqué en direct, ni cité ni lu à un commit passé', () => {
  const d = historique();
  const etat = { depot: 'Epreuve/depot', lu: '2026-12-06T12:00:00.000Z', ouvertes: [{ pr: 6, branche: 'spec/d', tete: 'e'.repeat(40), controles: 3, enCours: 1, refus: [] }], nonRelevees: [5] };
  const demandes = [];
  const enDirect = (json) => {
    demandes.push(json);
    return { code: 0, sortie: json ? JSON.stringify(etat) : texteDirect(etat), erreur: '' };
  };
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: d, direct: enDirect };
  const hors = lancer({ ...contexte, direct: undefined }, 'depot');
  const clair = lancer(contexte, 'depot', '--direct');
  assert.deepStrictEqual(clair, { code: 0, sortie: `${hors.sortie}\n${texteDirect(etat)}`, erreur: '' }, 'les comptes, puis l\'état présent');
  assert.deepStrictEqual(JSON.parse(lancer(contexte, 'depot', '--json', '--direct').sortie), { ...JSON.parse(lancer(contexte, 'depot', '--json').sortie), direct: etat });
  assert.deepStrictEqual(demandes, [false, true]);
  for (const args of [['--direct', '--ligne'], ['--direct', '--jusqua', git(d, 'rev-parse', 'HEAD')]]) assert.equal(lancer(contexte, 'depot', ...args).code, 2, args.join(' '));
  assert.equal(demandes.length, 2, 'refusée, la commande ne lance rien');
  // La forge injoignable : les comptes restent, le refus dit pourquoi.
  const panne = lancer({ ...contexte, direct: () => ({ code: 1, sortie: '', erreur: 'REFUS  forge : gh: non connecté' }) }, 'depot', '--direct');
  assert.deepStrictEqual(panne, { code: 1, sortie: hors.sortie, erreur: 'REFUS  en direct : forge : gh: non connecté' });
});

test('Ligne de commande : codes de sortie ; le magasin d\'épreuve seul est écrit', () => {
  const [a, b] = [INSTANCES.A(), INSTANCES.B()];
  const contexte = { magasin: join(temporaire('magasin'), MAGASIN), depot: depot() };
  assert.equal(lancer(contexte, 'inscrire').code, 2);
  assert.equal(lancer(contexte, 'publier').code, 2);
  assert.equal(lancer(contexte, 'etat', '--projet', a).code, 2);
  assert.equal(lancer(contexte, 'proposer', '--date').code, 2);
  assert.match(lancer(contexte, 'inscrire', '--projet', a).sortie, new RegExp(`^projet inscrit, instance ${PREFIXE.A}`));
  assert.equal(lancer(contexte, 'inscrire', '--projet', b).code, 0);
  assert.match(lancer(contexte, 'relever').sortie, new RegExp(`^${PREFIXE.A} {2}docs/c7e/observations\\.jsonl : 24 enveloppes relevées, 24 en tout$`, 'm'));
  const e = lancer(contexte, 'etat');
  assert.equal(e.code, 0, e.erreur);
  assert.match(e.sortie, /^2 instances, 0 enveloppe écartée : système ou version inconnus du dépôt$/m);
  assert.match(e.sortie, /^ {2}generateur-skill-ticket 1\.3\.0 : à jour$/m);
  const c = JSON.parse(lancer(contexte, 'confronter', '--json').sortie);
  assert.deepStrictEqual(c.candidats.map(cle), ['retour generateur-skill-ticket commit-hors-plan-back micro', 'recurrence generateur-skill-ticket requete-native meso-composants']);
  assert.match(lancer(contexte, 'proposer', '--date', '2026-11-24').sortie, /^écrite : observatoire\/propositions\/2026-11-24-generateur-skill-ticket-commit-hors-plan-back-micro\.md ; à relire, compléter et apporter par une pull request$/m);
  assert.match(lancer(contexte, 'suivre').sortie, /^ouverte {2}observatoire\/propositions\/2026-11-24-/m);
  assert.deepStrictEqual(lancer(contexte, 'verifier'), { code: 0, sortie: 'magasin, propositions et examens intacts', erreur: '' });
  const miroir = join(contexte.magasin, 'instances', sha256(SELS.A), 'observations.tete');
  writeFileSync(miroir, '{}\n');
  assert.equal(lancer(contexte, 'verifier').code, 1);
  assert.equal(lancer(contexte, 'relever').code, 1);
  const processus = spawnSync(process.execPath, [join(ICI, '..', 'outils', 'observatoire.mjs'), 'publier'], { encoding: 'utf8' });
  assert.deepStrictEqual([processus.status, processus.stdout], [2, ''], 'en processus : usage incorrect, rien d\'écrit');
});

// ---- D14 : confrontation des campagnes ----

const EVALUATRICE = 'Évaluatrice d\'épreuve, chez le client Dupont';
/**
 * Une campagne close de dix paires dans le projet de l'instance `nom`, commitée puis exportée par l'orchestrateur :
 * `issues[i]`, pour la paire i, qui l'emporte en Q, 'm' la méthode, 'b' la base, '=' égalité ; R toujours égal.
 * Les paires impaires évaluées par une personne, les autres par un modèle.
 */
function campagneClose(p, nom, campagne, issues, { date = '2026-12-04', methode = '3.9.0' } = {}) {
  if (!existsSync(join(p, '.git'))) orchestrateur(p, nom, []);
  const dossier = join(p, 'docs', 'c7e', 'campagnes', campagne);
  mkdirSync(join(dossier, 'evaluations'), { recursive: true });
  const plan = {
    format: FORMAT_CAMPAGNE, nom: campagne, methode, traitants: [{ nom: PAR }, { modele: 'modele-a' }],
    paires: issues.map((_, i) => ({ id: `P${String(i + 1).padStart(2, '0')}`, avec: `QRS-${2 * i + 1}`, sans: `QRS-${2 * i + 2}`, complexite: 'moyenne', criticite: 'haute' })),
  };
  writeFileSync(join(dossier, 'plan.json'), `${JSON.stringify({ ...plan, ratification: { par: PAR, date: '2026-12-01', empreinte: empreinteDuPlan(plan) } }, null, 2)}\n`);
  const comptes = { m: ['9/10', '5/10'], b: ['5/10', '9/10'], '=': ['7/10', '7/10'] };
  issues.forEach((issue, i) => {
    [['avec', 2 * i + 1], ['sans', 2 * i + 2]].forEach(([condition, k], c) => {
      const personne = i % 2 === 0;
      const entete = {
        format: FORMAT_EVAL, campagne, paire: `P${String(i + 1).padStart(2, '0')}`, ticket: `QRS-${k}`, condition, date,
        evaluateur: personne ? 'evaluateur' : 'observateur-externe', ...(personne ? { nom: EVALUATRICE } : { modele: 'modele-b' }),
        conventions: comptes[issue][c], 'cas-limites': comptes[issue][c], dependances: '3/5',
      };
      writeFileSync(join(dossier, 'evaluations', `QRS-${k}.md`), `---\n${Object.entries(entete).map(([cle, v]) => `${cle}: ${v}`).join('\n')}\n---\n\n## Constats\n\n- Ticket QRS-${k}, chez le client Dupont.\n`);
    });
  });
  writeFileSync(join(dossier, 'resultat.md'), texteDuResultat(mesurer({ projet: p, campagne })));
  git(p, 'add', '--', `docs/c7e/campagnes/${campagne}`);
  execFileSync('git', ['commit', '-q', '-F', '-'], { cwd: p, input: `Campagne ${campagne}`, env: { ...process.env, GIT_AUTHOR_DATE: `${date} 18:00:00 +0000`, GIT_COMMITTER_DATE: `${date} 18:00:00 +0000` }, stdio: ['pipe', 'pipe', 'ignore'] });
  const r = exporterOrchestrateur({ projet: p, sel: SELS[nom] });
  assert.deepStrictEqual(r.erreurs, [], `export de la campagne ${campagne}, instance ${nom}`);
}

/** Un verdict d'épreuve, tel que l'exporte l'orchestrateur (socle, section 6.9), pour un journal écrit à la main. */
const verdictDe = (campagne, motif, nature, version, date, paires = 10) => ({
  date, systeme: { nom: 'orchestrateur-c7e', version }, ordre: 'OC2', niveau: 'N2', type: 'observation', motif, sujet: 'agent:orchestrateur-c7e',
  source: { format: 'orchestrateur.resultat/1', journal: sha256(campagne), numero: motif === 'valeur-q' ? 1 : 2 }, nature, cible: 'specification',
  ancre: { nature: 'campagne', ref: sha256(campagne) }, mesure: { nom: 'paires-evaluees', valeur: paires },
});

test('D14 : une campagne close, exportée par l\'orchestrateur, se confronte : version évaluée, tickets évalués, verdicts ; un verdict sans effet observé fait un candidat valeur par indicateur', () => {
  const d = projet('D');
  // Q : la méthode devant dans trois paires, la base dans deux : non observé ; R : toutes égales, non observé.
  campagneClose(d, 'D', 'mesure-a', ['m', 'm', 'm', 'b', 'b', '=', '=', '=', '=', '=']);
  const lieux = observatoire([d]);
  const r = confronter(lieux);
  assert.deepStrictEqual(r.erreurs, []);
  assert.deepStrictEqual(r.campagnes, [{
    instance: PREFIXE.D, campagne: sha256(`${SELS.D}:mesure-a`).slice(0, 8), methode: '3.9.0', Q: { verdict: 'non-observe', paires: 10 }, R: { verdict: 'non-observe', paires: 10 }, evaluations: 20,
  }]);
  const valeurs = r.candidats.filter((c) => c.sorte === 'valeur');
  assert.deepStrictEqual(valeurs.map((c) => [c.systeme, c.motif, c.versions, c.instances, c.enveloppes]), [
    ['orchestrateur-c7e', 'valeur-q', ['3.9.0'], 1, 1],
    ['orchestrateur-c7e', 'valeur-r', ['3.9.0'], 1, 1],
  ], 'dès une instance, un candidat par indicateur');
  assert.ok(valeurs.every((c) => c.profondeur === undefined && c.invariant === undefined));
  const sortie = lancer(lieux, 'confronter').sortie;
  assert.match(sortie, new RegExp(`^  ${PREFIXE.D}:[0-9a-f]{8}, méthode 3\\.9\\.0 : 20 tickets évalués ; Q effet non observé, 10 paires ; R effet non observé, 10 paires$`, 'm'));
  assert.match(sortie, /^ {2}valeur {2}orchestrateur-c7e, valeur-q : 1 instance, 1 enveloppe$/m);
  // Une campagne qui observe l'effet, ou indécidable, ne fait pas de candidat.
  const e = projet('E');
  campagneClose(e, 'E', 'mesure-b', Array(10).fill('m'));
  campagneClose(e, 'E', 'mesure-c', Array(9).fill('b'), { date: '2026-12-05' });
  const r2 = confronter(observatoire([e]));
  assert.deepStrictEqual(r2.campagnes.map((c) => [c.Q.verdict, c.R.verdict]).sort(), [['indecidable', 'indecidable'], ['observe', 'non-observe']]);
  assert.deepStrictEqual(r2.candidats.filter((c) => c.sorte === 'valeur').map((c) => c.motif), ['valeur-r'], 'seul R, non observé, fait un candidat');
  // Un verdict contraire, la base devant dans les dix paires, en fait un aussi.
  const c = projet('C');
  campagneClose(c, 'C', 'mesure-x', Array(10).fill('b'));
  const r3 = confronter(observatoire([c]));
  assert.deepStrictEqual(r3.campagnes.map((x) => [x.Q.verdict, x.R.verdict]), [['contraire', 'non-observe']]);
  assert.deepStrictEqual(r3.candidats.filter((x) => x.sorte === 'valeur').map((x) => [x.motif, x.verdicts.map((v) => v.verdict)]), [['valeur-q', ['contraire']], ['valeur-r', ['non-observe']]]);
});

test('D14 : une proposition valeur suit le format, à l\'orchestrateur ; refusée, elle ne revient qu\'avec une campagne nouvelle', () => {
  const d = projet('D');
  campagneClose(d, 'D', 'mesure-a', ['m', 'm', 'm', 'b', 'b', '=', '=', '=', '=', '=']);
  const lieux = observatoire([d]);
  const p1 = proposer({ ...lieux, date: '2026-12-10' });
  assert.deepStrictEqual(p1.ecrites, [`${PROPOSITIONS}/2026-12-10-orchestrateur-c7e-valeur-q.md`, `${PROPOSITIONS}/2026-12-10-orchestrateur-c7e-valeur-r.md`]);
  const texte = readFileSync(join(lieux.depot, p1.ecrites[0]), 'utf8');
  const { entete, erreurs } = controlerProposition(texte);
  assert.deepStrictEqual(erreurs, []);
  assert.deepStrictEqual([entete.systeme, entete.sorte, entete.motif, entete.versions, entete.instances, entete.enveloppes, entete.statut], ['orchestrateur-c7e', 'valeur', 'valeur-q', ['3.9.0'], 1, 1, 'ouverte']);
  assert.match(texte, /^# Proposition : valeur-q, orchestrateur-c7e$/m);
  assert.match(texte, /une campagne de mesure close conclut sans effet observé de la méthode sur Q, la qualité, dans 1 instance, à la version 3\.9\.0/);
  assert.match(texte, /La valeur annoncée de la méthode reste une hypothèse \(`orchestrateur-c7e:D7\.INV-1`\)/);
  assert.match(texte, /Verdicts : `[0-9a-f]{8}:\d+`, effet non observé, 10 paires évaluées, méthode 3\.9\.0\./);
  for (const motif of [/QRS-/, /mesure-a/, /Dupont/, /Évaluatrice/, /modele-[ab]/]) assert.doesNotMatch(texte, motif);
  for (const [faux, attendu] of [
    [texte.replace('systeme: orchestrateur-c7e', 'systeme: java'), /systeme « java » : orchestrateur-c7e, pour une proposition par valeur/],
    [texte.replace('motif: valeur-q', 'motif: valeur-v'), /motif « valeur-v » : valeur-q ou valeur-r, l'indicateur sans effet observé/],
    [texte.replace('motif: valeur-q', 'motif: valeur-q\nprofondeur: micro'), /profondeur : aucune pour une proposition par valeur/],
  ]) assert.ok(controlerProposition(faux).erreurs.some((x) => attendu.test(x)), `${attendu}`);
  // Refusée : elle ne revient pas sans campagne nouvelle, même relevée de nouveau.
  ecrireStatut(lieux.depot, p1.ecrites[0], 'statut: refusee\npr: 90');
  rmSync(join(lieux.depot, p1.ecrites[1]));
  const p2 = proposer({ ...lieux, date: '2026-12-11' });
  assert.deepStrictEqual(p2.ecrites, [`${PROPOSITIONS}/2026-12-11-orchestrateur-c7e-valeur-r.md`]);
  assert.ok(p2.ignorees.some((i) => i.candidat === 'orchestrateur-c7e, valeur-q' && /^refusée, sans campagne nouvelle : /.test(i.raison)), JSON.stringify(p2.ignorees));
  // Une campagne nouvelle, dans la même instance, la fait revenir : une instance suffit à proposer une valeur.
  campagneClose(d, 'D', 'mesure-d', ['b', 'm', '=', '=', '=', '=', '=', '=', '=', '='], { date: '2026-12-12' });
  assert.deepStrictEqual(relever(lieux).erreurs, []);
  const p3 = proposer({ ...lieux, date: '2026-12-13' });
  assert.deepStrictEqual(p3.ecrites, [`${PROPOSITIONS}/2026-12-13-orchestrateur-c7e-valeur-q.md`]);
  assert.deepStrictEqual(controlerProposition(readFileSync(join(lieux.depot, p3.ecrites[0]), 'utf8')).entete.enveloppes, 2);
});

test('D5 : l\'effet d\'une proposition valeur ratifiée est le premier verdict décisif d\'une campagne close sur une version qui la porte ; indécidable avant', () => {
  const v = VERSION_ORCHESTRATEUR;
  const d = projet('D');
  campagneClose(d, 'D', 'mesure-a', ['m', 'm', 'm', 'b', 'b', '=', '=', '=', '=', '=']);
  // Dans l'instance E : une campagne décisive sur une version antérieure, une indécidable sur la version qui la porte.
  const e = projet('E');
  const avant = [verdictDe('x', 'valeur-q', 'observe', '3.9.0', '2026-12-05T00:00:00Z'), verdictDe('y', 'valeur-q', 'indecidable', v, '2026-12-06T00:00:00Z', 8)];
  ecrireJournal(e, JOURNAL_ORCHESTRATEUR, 'E', avant);
  const lieux = observatoire([d, e]);
  const fichier = proposer({ ...lieux, date: '2026-12-10' }).ecrites.find((f) => f.endsWith('valeur-q.md'));
  ecrireStatut(lieux.depot, fichier, `statut: ratifiee\nversion: ${v}\npr: 91`);
  const suivi = () => suivre(lieux).suivis.find((s) => s.fichier === fichier);
  assert.deepStrictEqual([suivi().effet, suivi().campagne], ['indecidable', null], 'ni une version antérieure, ni un verdict indécidable ne comptent');
  assert.match(lancer(lieux, 'suivre').sortie, /: indécidable, aucune campagne close d'au moins dix paires sur une version qui la porte$/m);
  // Puis une campagne décisive sur la version qui la porte : c'est le premier verdict décisif.
  ecrireJournal(e, JOURNAL_ORCHESTRATEUR, 'E', [...avant, verdictDe('z', 'valeur-r', 'observe', v, '2026-12-07T00:00:00Z'), verdictDe('z', 'valeur-q', 'non-observe', v, '2026-12-07T00:00:00Z')]);
  assert.deepStrictEqual(relever(lieux).erreurs, []);
  assert.deepStrictEqual([suivi().effet, suivi().campagne], ['non-observe', { reference: `${PREFIXE.E}:4`, verdict: 'non-observe', paires: 10, methode: v }]);
  assert.match(lancer(lieux, 'suivre').sortie, new RegExp(`^ratifiee en ${v.replace(/\./g, '\\.')} {2}${fichier.replace(/\./g, '\\.')} : effet non observé, premier verdict décisif ${PREFIXE.E}:4, effet non observé, 10 paires, méthode ${v.replace(/\./g, '\\.')}$`, 'm'));
  // Un verdict décisif plus ancien, d'une autre instance, passe d'abord : c'est le premier.
  const f = projet('C');
  ecrireJournal(f, JOURNAL_ORCHESTRATEUR, 'C', [verdictDe('w', 'valeur-q', 'observe', v, '2026-12-06T12:00:00Z', 11)]);
  assert.deepStrictEqual(inscrire(f, lieux).erreurs, []);
  assert.deepStrictEqual(relever(lieux).erreurs, []);
  assert.deepStrictEqual([suivi().effet, suivi().campagne.reference], ['observe', `${PREFIXE.C}:1`]);
  // Un verdict contraire, plus ancien encore : l'effet n'est pas observé.
  const a = projet('A');
  ecrireJournal(a, JOURNAL_ORCHESTRATEUR, 'A', [verdictDe('u', 'valeur-q', 'contraire', v, '2026-12-06T06:00:00Z')]);
  assert.deepStrictEqual(inscrire(a, lieux).erreurs, []);
  assert.deepStrictEqual(relever(lieux).erreurs, []);
  assert.deepStrictEqual([suivi().effet, suivi().campagne.verdict, suivi().campagne.reference], ['non-observe', 'contraire', `${PREFIXE.A}:1`]);
});
