// Recette du relevé de la forge (observatoire 1.12.0, D13.INV-7) sur une forge d'épreuve : le client `gh api` reçoit
// une exécution d'épreuve, qui rend les réponses filtrées, une valeur JSON par ligne, comme gh les écrit, et refuse
// tout appel qui ne serait pas une lecture. Aucune connexion pendant la recette ; l'import passe par l'outil de
// l'observatoire, dans un processus à part, comme sur le poste. Les clones sont des dossiers temporaires.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { FORMAT_CI, ecrireExportCi } from '../outils/observatoire.mjs';
import { CI, JQ_COMMITS, JQ_CONTROLES, JQ_FUSIONNEES, JQ_OUVERTES, clientGh, direct, principal, relever, texteDirect, verifier } from '../outils/releve-ci.mjs';

const DEPOT = 'Epreuve/depot';
const temporaire = (nom) => mkdtempSync(join(tmpdir(), `releve-ci-${nom}-`));
const empreinte = (c) => c.repeat(40);
const git = (cwd, ...args) => execFileSync('git', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const ECRITURE = ['-f', '-F', '--field', '--raw-field', '-X', '--method', '--input', '-H', '--header'];

/** La forge d'épreuve : #1 et #3 fusionnées, #2 fermée sans fusion, #4 ouverte ; chaque commit et ses contrôles. */
const FORGE = {
  pulls: [{ pr: 1, branche: 'spec/a' }, { pr: 2, branche: 'essai', fermee: true }, { pr: 3, branche: 'spec/b' }],
  ouvertes: [{ pr: 4, branche: 'spec/c', tete: empreinte('e') }],
  commits: { 1: [empreinte('a'), empreinte('b')], 3: [empreinte('c'), empreinte('d')] },
  controles: {
    [empreinte('a')]: [['recette (windows)', 'failure'], ['recette (ubuntu)', 'timed_out'], ['vérificateur', 'success'], ['analyse', 'skipped']],
    [empreinte('b')]: [['recette (ubuntu)', 'success'], ['analyse', 'neutral'], ['ancien', 'cancelled']],
    [empreinte('c')]: [['recette', 'startup_failure'], ['recette', 'failure']],
    [empreinte('d')]: [],
    [empreinte('e')]: [['recette', 'success'], ['vérificateur', null, 'in_progress'], ['analyse', 'failure']],
  },
};
const ENTREES = {
  1: { pr: 1, branche: 'spec/a', fusion: empreinte('1'), commits: [{ sha: empreinte('a'), controles: 4, refus: ['recette (ubuntu)', 'recette (windows)'] }, { sha: empreinte('b'), controles: 3, refus: [] }] },
  3: { pr: 3, branche: 'spec/b', fusion: empreinte('3'), commits: [{ sha: empreinte('c'), controles: 2, refus: ['recette'] }, { sha: empreinte('d'), controles: 0, refus: [] }] },
};
const exportDe = (...numeros) => ({ format: FORMAT_CI, depot: DEPOT, pullRequests: numeros.map((n) => ENTREES[n]) });

/** Le client de la forge sur une exécution d'épreuve : chaque appel est noté, et ne peut être qu'une lecture. */
function forge(etat = FORGE) {
  const appels = [];
  const lignes = (xs) => xs.map((x) => `${JSON.stringify(x)}\n`).join('');
  const executer = (args) => {
    appels.push(args);
    assert.equal(args[0], 'api');
    for (const a of args) assert.ok(!ECRITURE.includes(a), `lecture seule : ${a}`);
    const [, adresse, ...options] = args;
    assert.ok(options.includes('--paginate'), 'chaque liste suit ses pages');
    const jq = options[options.indexOf('--jq') + 1];
    let m;
    if (adresse === `repos/${DEPOT}/pulls?state=closed&per_page=100`) {
      assert.equal(jq, JQ_FUSIONNEES);
      return lignes(etat.pulls.filter((p) => !p.fermee).map((p) => ({ base: { repo: { full_name: p.depot ?? DEPOT } }, head: { ref: p.branche }, merge_commit_sha: empreinte(String(p.pr)), merged_at: '2026-11-02T11:00:00Z', number: p.pr })));
    }
    if (adresse === `repos/${DEPOT}/pulls?state=open&per_page=100`) {
      assert.equal(jq, JQ_OUVERTES);
      return lignes(etat.ouvertes.map((p) => ({ head: { ref: p.branche, sha: p.tete }, number: p.pr })));
    }
    if ((m = new RegExp(`^repos/${DEPOT}/pulls/(\\d+)/commits\\?per_page=100$`).exec(adresse))) {
      assert.equal(jq, JQ_COMMITS);
      return lignes(etat.commits[m[1]].map((sha) => ({ sha })));
    }
    if ((m = new RegExp(`^repos/${DEPOT}/commits/([0-9a-f]{40})/check-runs\\?per_page=100$`).exec(adresse))) {
      assert.equal(jq, JQ_CONTROLES);
      return lignes((etat.controles[m[1]] ?? []).map(([name, conclusion, status = 'completed']) => ({ conclusion, name, status })));
    }
    throw new Error(`adresse inattendue : ${adresse}`);
  };
  return { appeler: clientGh(DEPOT, executer), appels };
}
const lireExport = (racine) => readFileSync(join(racine, ...CI.split('/')), 'utf8');
const deposer = (racine, x) => {
  mkdirSync(join(racine, 'observatoire', 'ci'), { recursive: true });
  writeFileSync(join(racine, ...CI.split('/')), typeof x === 'string' ? x : ecrireExportCi(x));
};

test('D13 : le relevé de la forge refait l\'export en entier, puis n\'ajoute que les pull requests fusionnées qu\'il ne couvre pas ; le même export, à l\'octet près', () => {
  const racine = temporaire('entier');
  const f = forge();
  const r = relever({ racine, depot: DEPOT, appeler: f.appeler });
  assert.equal(r.code, 0, r.erreur);
  assert.equal(r.appels, 7, 'les fusionnées, les commits des deux, les contrôles des quatre');
  assert.equal(lireExport(racine), ecrireExportCi(exportDe(1, 3)));
  assert.equal(r.sortie.split('\n')[0], 'relevé de la forge Epreuve/depot : 2 pull requests, 7 appels');
  // À jour : un seul appel, rien d'écrit.
  const avant = lireExport(racine);
  assert.deepStrictEqual(relever({ racine, appeler: forge().appeler }), { code: 0, sortie: 'export à jour : 2 pull requests, aucune à ajouter (1 appel à la forge)', erreur: '', appels: 1 });
  assert.equal(lireExport(racine), avant);
  // Une fusion de plus : ses commits et leurs contrôles seuls ; l'export complété est celui d'un relevé entier.
  const plus = structuredClone(FORGE);
  plus.pulls.push({ pr: 5, branche: 'spec/d' });
  plus.commits[5] = [empreinte('f')];
  plus.controles[empreinte('f')] = [['recette', 'success']];
  const f5 = forge(plus);
  const r5 = relever({ racine, appeler: f5.appeler });
  assert.equal(r5.code, 0, r5.erreur);
  assert.deepStrictEqual(f5.appels.map((a) => a[1]), [`repos/${DEPOT}/pulls?state=closed&per_page=100`, `repos/${DEPOT}/pulls/5/commits?per_page=100`, `repos/${DEPOT}/commits/${empreinte('f')}/check-runs?per_page=100`]);
  assert.match(r5.sortie, /^relevé de la forge Epreuve\/depot : 1 pull request, 3 appels\nexport des contrôles de la CI : 1 pull request ajoutée, 1 commit, dont 1 contrôlé et 0 refusé ; 3 en tout ; écrit dans /);
  const entier = temporaire('entier-5');
  assert.equal(relever({ racine: entier, depot: DEPOT, appeler: forge(plus).appeler }).code, 0);
  assert.equal(lireExport(racine), lireExport(entier));
  // --complet refait tout, à l'identique.
  const fc = forge(plus);
  assert.equal(relever({ racine, complet: true, appeler: fc.appeler }).code, 0);
  assert.equal(fc.appels.length, 9, 'les fusionnées, les commits des trois, les contrôles des cinq');
  assert.equal(lireExport(racine), lireExport(entier));
  // Refus : dépôt inconnu, un autre dépôt, un contrôle en cours ; l'export ne change pas.
  assert.deepStrictEqual(relever({ racine: temporaire('sans-depot'), appeler: f.appeler }), { code: 2, sortie: '', erreur: 'dépôt de la forge inconnu : --depot <propriétaire/nom>, ou un export qui le dit', appels: 0 });
  assert.deepStrictEqual(relever({ racine, depot: 'Autre/depot', appeler: f.appeler }), { code: 1, sortie: '', erreur: `${CI} : export de ${DEPOT}, relevé demandé de Autre/depot : un seul dépôt`, appels: 0 });
  const enCours = structuredClone(plus);
  enCours.pulls.push({ pr: 6, branche: 'spec/e' });
  enCours.commits[6] = [empreinte('9')];
  enCours.controles[empreinte('9')] = [['recette', null, 'in_progress']];
  const avant6 = lireExport(racine);
  const r6 = relever({ racine, appeler: forge(enCours).appeler });
  assert.equal(r6.code, 1);
  assert.match(r6.erreur, /^REFUS {2}controles\/9{40}\.json : 1 contrôle en cours, recette ; relever après leur fin$/);
  assert.equal(lireExport(racine), avant6);
});

test('D13 : le client de la forge n\'appelle que gh api, une adresse relative au dépôt, sans champ, méthode ni corps', () => {
  const appels = [];
  const appeler = clientGh(DEPOT, (args) => {
    appels.push(args);
    return '';
  });
  appeler(`repos/${DEPOT}/pulls?state=closed&per_page=100`, { paginer: true, jq: JQ_FUSIONNEES });
  appeler(`repos/${DEPOT}/pulls/3/commits?per_page=100`);
  assert.deepStrictEqual(appels, [['api', `repos/${DEPOT}/pulls?state=closed&per_page=100`, '--paginate', '--jq', JQ_FUSIONNEES], ['api', `repos/${DEPOT}/pulls/3/commits?per_page=100`]]);
  for (const adresse of [`https://api.github.com/repos/${DEPOT}/pulls`, 'repos/Autre/depot/pulls', `repos/${DEPOT}/../Autre/pulls`, `repos/${DEPOT}/pulls --method POST`]) {
    assert.throws(() => appeler(adresse), /une adresse relative au dépôt Epreuve\/depot attendue/, adresse);
  }
  assert.equal(appels.length, 2, 'rien n\'est appelé hors du dépôt');
});

test('D13 : verifier refait le relevé des pull requests que l\'export ajoute ou change depuis une révision, et les compare, entrée par entrée ; un écart est nommé', () => {
  const racine = temporaire('fidelite');
  git(racine, 'init', '-q', '-b', 'principale');
  git(racine, 'config', 'user.email', 'epreuve@exemple.invalid');
  git(racine, 'config', 'user.name', 'Épreuve');
  deposer(racine, exportDe(1));
  git(racine, 'add', '.');
  git(racine, 'commit', '-q', '-m', 'export');
  assert.deepStrictEqual(verifier({ racine, base: 'HEAD', appeler: forge().appeler }), { code: 0, sortie: 'fidélité de l\'export : aucune entrée ajoutée ni changée depuis HEAD', erreur: '', appels: 0 });
  deposer(racine, exportDe(1, 3));
  const f = forge();
  const r = verifier({ racine, base: 'HEAD', appeler: f.appeler });
  assert.deepStrictEqual(r, { code: 0, sortie: 'fidélité de l\'export : 1 pull request ajoutée ou changée depuis HEAD, n° 3, conformes à la forge (4 appels)', erreur: '', appels: 4 });
  // Une entrée retouchée, une pull request que la forge n'a pas fusionnée.
  const retouche = exportDe(1, 3);
  retouche.pullRequests = [retouche.pullRequests[0], { pr: 2, branche: 'essai', fusion: empreinte('2'), commits: [{ sha: empreinte('8'), controles: 0, refus: [] }] }, structuredClone(retouche.pullRequests[1])];
  retouche.pullRequests[2].commits[0].controles = 3;
  deposer(racine, retouche);
  const e = verifier({ racine, base: 'HEAD', appeler: forge().appeler });
  assert.equal(e.code, 1);
  assert.deepStrictEqual(e.erreur.split('\n'), ['ÉCART  n° 2 : la forge ne la donne pas fusionnée', 'ÉCART  n° 3, commit ccccccc : 3 contrôles, refus ["recette"] à l\'export ; 2, refus ["recette"] à la forge']);
  assert.deepStrictEqual(verifier({ racine, base: 'nulle-part', appeler: forge().appeler }), { code: 1, sortie: '', erreur: `révision « nulle-part » introuvable dans l'historique de ${racine}`, appels: 0 });
  // Sans export à la révision, chaque entrée est nouvelle.
  const vierge = temporaire('fidelite-vierge');
  git(vierge, 'init', '-q', '-b', 'principale');
  git(vierge, 'config', 'user.email', 'epreuve@exemple.invalid');
  git(vierge, 'config', 'user.name', 'Épreuve');
  writeFileSync(join(vierge, 'LISEZMOI'), 'épreuve\n');
  git(vierge, 'add', '.');
  git(vierge, 'commit', '-q', '-m', 'départ');
  deposer(vierge, exportDe(1, 3));
  assert.equal(verifier({ racine: vierge, base: 'HEAD', appeler: forge().appeler }).sortie, 'fidélité de l\'export : 2 pull requests ajoutées ou changées depuis HEAD, n° 1, n° 3, conformes à la forge (7 appels)');
});

test('D13 : l\'état présent de la forge, ses pull requests ouvertes et leurs contrôles, et les fusionnées que l\'export ne couvre pas, ne s\'écrit nulle part', () => {
  const racine = temporaire('direct');
  deposer(racine, exportDe(1));
  const avant = readdirSync(racine, { recursive: true }).sort();
  const maintenant = new Date('2026-12-06T12:00:00Z');
  const r = direct({ racine, appeler: forge().appeler, maintenant });
  const etat = { depot: DEPOT, lu: '2026-12-06T12:00:00.000Z', ouvertes: [{ pr: 4, branche: 'spec/c', tete: empreinte('e'), controles: 3, enCours: 1, refus: ['analyse'] }], nonRelevees: [3] };
  assert.deepStrictEqual(r, { code: 0, etat });
  assert.equal(texteDirect(etat), [
    'en direct de la forge Epreuve/depot, lu le 2026-12-06T12:00:00.000Z ; ni cité, ni versionné, ni compté :',
    '  #4 (spec/c) : 3 contrôles, 1 en cours, refusé par analyse',
    '  fusionnées que l\'export ne couvre pas : #3',
  ].join('\n'));
  assert.deepStrictEqual(readdirSync(racine, { recursive: true }).sort(), avant, 'rien d\'écrit');
  // La ligne de commande : en clair ou en JSON ; un usage incorrect est refusé.
  const lancer = (...argv) => {
    const sortie = [];
    const erreur = [];
    const code = principal(argv, (l) => sortie.push(l), (l) => erreur.push(l), { racine, appeler: forge().appeler, maintenant });
    return { code, sortie: sortie.join('\n'), erreur: erreur.join('\n') };
  };
  assert.deepStrictEqual(JSON.parse(lancer('direct', '--json').sortie), etat);
  assert.equal(lancer('direct').sortie, texteDirect(etat));
  for (const args of [[], ['inconnue'], ['verifier'], ['relever', '--json'], ['relever', '--depot'], ['direct', '--complet'], ['relever', '--complet', '--complet']]) assert.equal(lancer(...args).code, 2, args.join(' '));
});
