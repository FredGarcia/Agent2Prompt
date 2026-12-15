// Recette de la mesure du contexte d'un ticket de l'orchestrateur C7E (E8, D11.INV-7, depuis 3.13.0) : ce que
// l'orchestrateur lit pour un ticket, dans son ordre de lecture, contre le budget du ticket, celui du manifeste ou celui
// que le développeur règle sur le poste. Chaque test bâtit un dépôt de tickets d'épreuve dans un dossier temporaire ;
// l'outil n'y écrit rien.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activation } from '../../../tools/contexte.mjs';
import { VARIABLE_DU_BUDGET, budgetDuTicket, contexteDuTicket, lecturesDuTicket, modeleDuReferentiel, pilesDuTicket, principal } from '../outils/contexte.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const SPEC = join(ICI, '..');
const lire = (chemin) => readFileSync(chemin, 'utf8').replace(/\r\n/g, '\n');
const MANIFESTE = JSON.parse(lire(join(SPEC, 'manifest.json')));
const CLE = 'ABCDE-3700';
const TICKET_BACK = `[ticket]\nreference = "${CLE}"\nmeso_contrat = "M01"\nmeso_contrat_confirme = true\n\n[[ticket.backend.endpoints]]\nmethode = "GET"\nchemin = "/api/v1/donnees"\n`;
const QUALIFIE = `[ticket]\nreference = "${CLE}"\nmeso_contrat = "M01"\nmeso_contrat_confirme = true\n\n[ticket.demande]\nintention = { reponse = "Charger au clic" }\n`;

/** Un dépôt de tickets d'épreuve : sa copie du fichier d'invariants et, pour le ticket, les fichiers donnés. */
function projet(fichiers = {}) {
  const p = mkdtempSync(join(tmpdir(), 'c7e-contexte-'));
  const tous = { 'docs/c7e/meso-contrats.md': '# Invariants du projet\n\nUne copie remplie.\n', ...fichiers };
  for (const [chemin, contenu] of Object.entries(tous)) {
    mkdirSync(dirname(join(p, chemin)), { recursive: true });
    writeFileSync(join(p, chemin), contenu);
  }
  return p;
}

/** Les fichiers d'un dossier, avec leur taille et leur date : ce que l'outil ne doit pas changer. */
function etat(dossier, rel = '') {
  return readdirSync(join(dossier, rel), { withFileTypes: true }).flatMap((e) => {
    const r = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return etat(dossier, r);
    const s = statSync(join(dossier, r));
    return [`${r} ${s.size} ${s.mtimeMs}`];
  }).sort();
}

const lancer = (argv, { env = {}, dans } = {}) => {
  const sorties = [];
  const erreurs = [];
  const code = principal(argv, { sortie: (t) => sorties.push(t), erreur: (t) => erreurs.push(t), env, projet: dans });
  return { code, sortie: sorties.join('\n'), erreur: erreurs.join('\n') };
};

test('contexte : ce que l\'orchestrateur lit pour un ticket, dans son ordre de lecture ; les référentiels des couches que ses options nomment, les deux sans option ; ce qui manque au projet, pris au modèle ou omis', () => {
  assert.deepStrictEqual(pilesDuTicket(TICKET_BACK), ['java']);
  assert.deepStrictEqual(pilesDuTicket('[[ticket.frontend.fonctionnalites]]\nnom = "x"\n'), ['angular']);
  assert.deepStrictEqual(pilesDuTicket('[[ticket.persistance.schema]]\n\n[[ticket.frontend.elements_graphiques]]\n'), ['java', 'angular']);
  assert.deepStrictEqual(pilesDuTicket(QUALIFIE), ['java', 'angular'], 'qualifié, sans option : les deux couches, au plus');
  assert.deepStrictEqual(pilesDuTicket(null), ['java', 'angular']);
  const p = projet({ [`docs/demandes/${CLE}/ticket.toml`]: TICKET_BACK, [`docs/demandes/${CLE}/us.md`]: '# US\n' });
  const lectures = lecturesDuTicket({ cle: CLE, projet: p });
  assert.deepStrictEqual(lectures.map((l) => l.id), [
    'projet/docs/c7e/meso-contrats.md',
    'orchestrateur-c7e/modules/acceptable/SKILL.md',
    'orchestrateur-c7e/modules/qualification/SKILL.md',
    'orchestrateur-c7e/modules/referentiel/SKILL.md',
    'projet/docs/c7e/referentiel-meso-contrats.toml',
    `projet/docs/demandes/${CLE}/ticket.toml`,
    `projet/docs/demandes/${CLE}/us.md`,
    'orchestrateur-c7e/socle/SKILL.md',
    'orchestrateur-c7e/references/java.md',
  ]);
  assert.equal(lectures[0].texte, '# Invariants du projet\n\nUne copie remplie.\n', 'la copie du projet');
  assert.equal(lectures[4].texte, modeleDuReferentiel(), 'sans référentiel au projet, le modèle, que l\'installation écrit à l\'identique');
  // Le générateur donne le ticket, les documents et les couches de l'arbre ; les modules recette et filiation ne se lisent jamais pour un ticket.
  const donnees = lecturesDuTicket({ cle: CLE, projet: p, ticket: QUALIFIE, documents: [], piles: ['angular'] });
  assert.deepStrictEqual(donnees.map((l) => l.id).slice(5), [`projet/docs/demandes/${CLE}/ticket.toml`, 'orchestrateur-c7e/socle/SKILL.md', 'orchestrateur-c7e/references/angular.md']);
  assert.ok(lectures.every((l) => !/recette|filiation|JOURNAL/.test(l.id)));
  // L'activation, nom, description et corps du point d'entrée, comme le dépôt la mesure ; au plus, en plus, les lectures.
  const c = contexteDuTicket(lectures);
  assert.equal(c.activation.tokens, activation(lire(join(SPEC, 'SKILL.md'))).tokens);
  assert.equal(c.au_plus.caracteres, c.activation.caracteres + lectures.reduce((n, l) => n + l.texte.length, 0));
});

test('contexte : le budget du ticket, celui du manifeste, ajusté sur le poste pour tous par C7E_BUDGET_TICKET, ou pour un ticket par --budget ; un réglage qui n\'est pas un nombre entier positif de tokens est refusé', () => {
  assert.equal(VARIABLE_DU_BUDGET, 'C7E_BUDGET_TICKET');
  assert.deepStrictEqual(MANIFESTE.budget, { activation: 25000, ticket: 80000 });
  assert.deepStrictEqual(budgetDuTicket({ env: {} }), { tokens: 80000, source: 'manifeste' });
  assert.deepStrictEqual(budgetDuTicket({ env: { C7E_BUDGET_TICKET: '' } }), { tokens: 80000, source: 'manifeste' });
  assert.deepStrictEqual(budgetDuTicket({ env: { C7E_BUDGET_TICKET: '100000' } }), { tokens: 100000, source: 'poste, C7E_BUDGET_TICKET' });
  assert.deepStrictEqual(budgetDuTicket({ option: '60000', env: { C7E_BUDGET_TICKET: '100000' } }), { tokens: 60000, source: 'ticket, --budget' });
  for (const faux of ['beaucoup', '0', '-5', '1.5', '80 000', '0x10']) {
    assert.throws(() => budgetDuTicket({ env: { C7E_BUDGET_TICKET: faux } }), new RegExp(`C7E_BUDGET_TICKET : « ${faux.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} », un nombre entier positif de tokens attendu`));
    assert.throws(() => budgetDuTicket({ option: faux, env: {} }), /--budget : /);
  }
});

test('contexte : mesurer lit sans rien écrire ; dans le budget, code 0 ; au-delà, code 1, et l\'IA propose de réduire le périmètre, de découper ou de relever le budget ; un usage ou un réglage incorrect, code 2', () => {
  const p = projet({ [`docs/demandes/${CLE}/ticket.toml`]: QUALIFIE });
  const avant = etat(p);
  const tenu = lancer(['mesurer', CLE], { dans: p });
  assert.equal(tenu.code, 0, tenu.erreur);
  assert.match(tenu.sortie, new RegExp(`^Contexte de ${CLE}, orchestrateur-c7e ${MANIFESTE.version.replace(/\./g, '\\.')} : à l'activation, [\\d ]+ car\\., [\\d ]+ tokens ; au plus, [\\d ]+ car\\., [\\d ]+ tokens\\.$`, 'm'));
  assert.match(tenu.sortie, /^- orchestrateur-c7e\/references\/angular\.md : [\d ]+ car\., référentiel d'une couche que le ticket touche$/m);
  assert.match(tenu.sortie, /^Dans le budget du ticket, 80 000 tokens \(manifeste\)\.$/m);
  const json = JSON.parse(lancer(['mesurer', CLE, '--json'], { dans: p }).sortie);
  assert.equal(json.cle, CLE);
  assert.equal(json.tenu, true);
  assert.equal(json.activation.tokens, activation(lire(join(SPEC, 'SKILL.md'))).tokens);
  assert.ok(json.activation.tokens <= MANIFESTE.budget.activation, 'l\'activation tient son budget');
  const audela = lancer(['mesurer', CLE, '--budget', '1000'], { dans: p, env: { C7E_BUDGET_TICKET: '100000' } });
  assert.equal(audela.code, 1);
  assert.match(audela.sortie, /^Au-delà du budget du ticket, 1 000 tokens \(ticket, --budget\), de [\d ]+ tokens : réduire le périmètre du ticket, le découper, ou relever son budget, au choix du développeur\.$/m);
  const poste = lancer(['mesurer', CLE], { dans: p, env: { C7E_BUDGET_TICKET: '2000' } });
  assert.equal(poste.code, 1);
  assert.match(poste.sortie, /\(poste, C7E_BUDGET_TICKET\)/);
  assert.deepStrictEqual(etat(p), avant, 'rien n\'est écrit');
  assert.equal(lancer(['mesurer', CLE], { dans: p, env: { C7E_BUDGET_TICKET: 'beaucoup' } }).code, 2);
  for (const argv of [[], ['mesure', CLE], ['mesurer'], ['mesurer', 'abcde-3700'], ['mesurer', CLE, '--budget'], ['mesurer', CLE, '--sortie', 'x']]) {
    assert.equal(lancer(argv, { dans: p }).code, 2, argv.join(' '));
  }
});
